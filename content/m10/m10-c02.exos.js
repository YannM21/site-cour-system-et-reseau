COURSE.registerExos({
  id: "m10-c02",
  exercices: [
    {
      titre: "Lire et écrire des noms distinctifs",
      niveau: 1,
      enonce: `
<p>Le domaine est <code>ad.durand-transports.example</code>. Voici trois noms distinctifs relevés dans l'annuaire :</p>
<pre class="schema">a. CN=Julien Martin,OU=Utilisateurs,OU=Comptabilite,OU=Siege,DC=ad,DC=durand-transports,DC=example
b. CN=PC-SIE-012,OU=Postes,OU=Siege,DC=ad,DC=durand-transports,DC=example
c. CN=Stagiaire2024,CN=Users,DC=ad,DC=durand-transports,DC=example</pre>
<ol>
  <li>Pour chacun, indiquez le type probable d'objet, son nom commun et l'emplacement où il est rangé, en partant de la racine du domaine.</li>
  <li>Écrivez le nom distinctif de Sandrine Bernard, rangée dans l'UO <code>Utilisateurs</code> de l'UO <code>Grenoble</code>, elle-même à la racine du domaine.</li>
  <li>Écrivez le nom distinctif de l'UO <code>Grenoble</code> elle-même.</li>
  <li>L'administrateur veut appliquer une stratégie de groupe au compte <code>Stagiaire2024</code> en la liant à son emplacement actuel. Est-ce possible ? Que proposez-vous ?</li>
</ol>`,
      correction: `
<ol>
  <li>On lit de droite à gauche :
    <ul>
      <li><strong>a.</strong> un utilisateur, <code>Julien Martin</code>, rangé dans l'UO <code>Utilisateurs</code>, sous-UO de <code>Comptabilite</code>, sous-UO de <code>Siege</code>, à la racine du domaine ;</li>
      <li><strong>b.</strong> un ordinateur, <code>PC-SIE-012</code>, dans l'UO <code>Postes</code> de l'UO <code>Siege</code> ;</li>
      <li><strong>c.</strong> un compte, <code>Stagiaire2024</code>, dans <code>CN=Users</code> : le préfixe <code>CN</code> montre qu'il s'agit du <strong>conteneur par défaut</strong> Users, pas d'une UO.</li>
    </ul>
  Les trois composants <code>DC=ad,DC=durand-transports,DC=example</code> forment le nom DNS du domaine, un composant par partie.</li>
  <li><code>CN=Sandrine Bernard,OU=Utilisateurs,OU=Grenoble,DC=ad,DC=durand-transports,DC=example</code></li>
  <li><code>OU=Grenoble,DC=ad,DC=durand-transports,DC=example</code> : une UO est elle-même un objet, de classe <code>organizationalUnit</code>, et a donc son propre nom distinctif.</li>
  <li><strong>Non</strong> : on ne peut pas lier de stratégie de groupe aux conteneurs par défaut <code>Users</code> et <code>Computers</code>, qui ne sont pas des UO. Il faut <strong>déplacer</strong> le compte dans une UO de l'arborescence prévue (ou, si ce compte de stagiaire n'est plus utilisé, le désactiver). Le déplacement change le nom distinctif mais ni le SID ni le GUID : le compte conserve tous ses droits.</li>
</ol>`
    },
    {
      titre: "Vrai ou faux : le vocabulaire de l'annuaire",
      niveau: 1,
      enonce: `
<p>Indiquez si chaque affirmation est vraie ou fausse, et corrigez celles qui sont fausses.</p>
<ol>
  <li>Le domaine est la frontière de sécurité d'Active Directory.</li>
  <li>On peut donner des droits NTFS sur un dossier à une unité d'organisation.</li>
  <li>Une extension de schéma ne concerne que le domaine où elle est faite.</li>
  <li>Dans une forêt à domaine unique, tous les contrôleurs de domaine devraient être catalogues globaux.</li>
  <li>Un compte supprimé puis recréé avec le même nom retrouve ses droits sur les partages.</li>
  <li>Une modification faite sur SRV-DC02 est répliquée vers SRV-DC01, et inversement.</li>
  <li>Le nom NetBIOS du domaine, <code>DURAND</code>, est celui que l'on utilise dans la forme <code>DURAND&#92;j.martin</code>.</li>
  <li>Microsoft Entra ID est une copie d'AD DS hébergée chez Microsoft.</li>
</ol>`,
      correction: `
<ol>
  <li><strong>Faux.</strong> La frontière de sécurité est la <strong>forêt</strong> : un administrateur d'un domaine peut, par des moyens techniques, prendre le contrôle des autres domaines de la forêt. Deux entités à isoler réellement exigent deux forêts.</li>
  <li><strong>Faux.</strong> Une UO sert à ranger, déléguer et lier des stratégies de groupe ; ce n'est pas un groupe de sécurité. Les droits se donnent à des groupes (organisation détaillée en m10-c04).</li>
  <li><strong>Faux.</strong> Le schéma est <strong>unique pour toute la forêt</strong> et répliqué partout ; une extension est de plus irréversible (on peut désactiver un attribut ajouté, pas le supprimer).</li>
  <li><strong>Vrai.</strong> C'est d'ailleurs le réglage par défaut lors de la promotion.</li>
  <li><strong>Faux.</strong> Le nouveau compte a un autre SID ; or ce sont les SID, pas les noms, qui figurent dans les listes de contrôle d'accès. Il ne retrouve aucun de ses droits. D'où la règle : désactiver plutôt que supprimer à la hâte.</li>
  <li><strong>Vrai.</strong> Tous les contrôleurs (hors RODC) acceptent les modifications et les répliquent : c'est le modèle multi-maîtres.</li>
  <li><strong>Vrai.</strong> Le nom NetBIOS, court (15 caractères au plus), sert dans la forme <code>DOMAINE&#92;utilisateur</code> ; le nom DNS est <code>ad.durand-transports.example</code>.</li>
  <li><strong>Faux.</strong> Entra ID est un service d'identité cloud distinct, fondé sur des protocoles web (OAuth 2.0, OpenID Connect, SAML), sans UO ni stratégies de groupe ; on y <strong>synchronise</strong> les comptes d'AD DS avec Entra Connect.</li>
</ol>`
    },
    {
      titre: "Suivre une authentification Kerberos",
      niveau: 2,
      enonce: `
<p>Julien Martin (<code>j.martin</code>) ouvre une session sur <code>PC-SIE-012</code> puis ouvre le partage <code>&#92;&#92;SRV-FIC01&#92;Partages</code>.</p>
<ol>
  <li>Remettez dans l'ordre les échanges suivants et indiquez pour chacun l'émetteur et le destinataire : TGS-REP, AS-REQ, AP-REQ, AS-REP, TGS-REQ.</li>
  <li>Avec quelle clé est chiffré le TGT ? Et le ticket de service pour <code>cifs/SRV-FIC01</code> ? Pourquoi le serveur de fichiers n'a-t-il pas besoin d'interroger le contrôleur pour connaître les groupes de l'utilisateur ?</li>
  <li>L'horloge de <code>PC-SIE-012</code> avance de 7 minutes sur celle de <code>SRV-DC01</code>. Que se passe-t-il, et pourquoi Kerberos impose-t-il cette contrainte ?</li>
  <li>Le matin même, l'administrateur a ajouté <code>j.martin</code> à un groupe qui donne accès à un nouveau dossier. Julien, dont la session est ouverte depuis 8 h, n'y a toujours pas accès à 10 h. Expliquez et proposez deux solutions.</li>
  <li>Un collègue accède au partage par <code>&#92;&#92;10.10.10.20&#92;Partages</code>. Quel protocole d'authentification est alors utilisé, et pourquoi est-ce une mauvaise habitude ?</li>
</ol>`,
      correction: `
<ol>
  <li>Ordre :
    <ol>
      <li><strong>AS-REQ</strong>, du poste vers le KDC de <code>SRV-DC01</code> : demande contenant l'horodatage chiffré avec une clé dérivée du mot de passe ;</li>
      <li><strong>AS-REP</strong>, du KDC vers le poste : le TGT ;</li>
      <li><strong>TGS-REQ</strong>, du poste vers le KDC : le TGT et la demande de ticket pour <code>cifs/SRV-FIC01</code> ;</li>
      <li><strong>TGS-REP</strong>, du KDC vers le poste : le ticket de service ;</li>
      <li><strong>AP-REQ</strong>, du poste vers <code>SRV-FIC01</code> : présentation du ticket de service.</li>
    </ol>
  </li>
  <li>Le TGT est chiffré avec la clé du compte <code>krbtgt</code>, que seul le KDC connaît : le poste le transporte sans pouvoir le lire ni le modifier. Le ticket de service est chiffré avec la clé du <strong>compte d'ordinateur</strong> de <code>SRV-FIC01</code> et contient la liste des groupes de l'utilisateur : le serveur le déchiffre avec sa propre clé et y lit directement l'identité et les groupes.</li>
  <li>L'écart dépasse la tolérance par défaut de <strong>5 minutes</strong> : le KDC rejette l'horodatage et l'authentification Kerberos échoue (erreurs d'ouverture de session ou d'accès aux partages). L'horodatage chiffré protège contre le <strong>rejeu</strong> : une demande capturée ne peut pas être renvoyée plus tard. La cause est à chercher dans la synchronisation horaire du poste (hiérarchie postes, contrôleurs, émulateur PDC, vue en m10-c07), une pile CMOS usée ou une machine virtuelle restaurée.</li>
  <li>Les groupes figurent dans les tickets, qui ont été délivrés à l'ouverture de session, avant l'ajout. Les tickets en cache ne contiennent donc pas le nouveau groupe. Solutions : <strong>fermer puis rouvrir la session</strong>, ou <strong>purger les tickets</strong> avec <code>klist purge</code> pour forcer la demande de nouveaux tickets (pour un accès à un partage, cela suffit en général ; la fermeture de session reste la méthode la plus sûre).</li>
  <li>L'accès par adresse IP empêche Kerberos, qui s'appuie sur le nom du service : Windows se replie sur <strong>NTLM</strong>, plus ancien et moins sûr (vulnérable au relais et au cassage hors ligne), dont Microsoft annonce l'abandon progressif. On accède toujours aux ressources par leur nom DNS.</li>
</ol>`
    },
    {
      titre: "Diagnostiquer des ouvertures de session lentes à l'agence",
      niveau: 2,
      enonce: `
<p>Un lundi, l'agence de Grenoble signale : ouvertures de session très lentes, lecteurs réseau absents, et une nouvelle collaboratrice qui ne peut pas ouvrir de session du tout. Internet fonctionne parfaitement. Le prestataire a changé la box Internet de l'agence pendant le week-end. Sur <code>PC-GRE-004</code>, vous relevez (exemple représentatif) :</p>
<pre class="terminal">C:&#92;&gt; ipconfig /all | findstr /C:"Serveurs DNS" /C:"Adresse IPv4"
   Adresse IPv4. . . . . . . . . . . . . .: 192.168.1.23(préféré)
   Serveurs DNS. . . . . . . . . . . . . .: 192.168.1.1

C:&#92;&gt; nslookup -type=SRV _ldap._tcp.dc._msdcs.ad.durand-transports.example
Serveur :   UnKnown
Address:  192.168.1.1

*** UnKnown ne parvient pas à trouver _ldap._tcp.dc._msdcs.ad.durand-transports.example : Non-existent domain

C:&#92;&gt; nltest /dsgetdc:ad.durand-transports.example
Échec de l'obtention du nom du contrôleur de domaine : Statut = 1355 0x54b ERROR_NO_SUCH_DOMAIN</pre>
<ol>
  <li>Quelle est la cause de l'incident ? Appuyez-vous sur chacune des trois sorties.</li>
  <li>Pourquoi Internet fonctionne-t-il, et pourquoi les utilisateurs habituels finissent-ils par ouvrir une session alors que la nouvelle collaboratrice n'y arrive pas ?</li>
  <li>Quelle correction durable proposez-vous ?</li>
  <li>Une fois la correction faite, quelles deux commandes relancez-vous, et qu'attendez-vous ?</li>
</ol>`,
      correction: `
<ol>
  <li>La nouvelle box distribue par DHCP <strong>ses propres adresses</strong>, dont <strong>elle-même comme serveur DNS</strong> (192.168.1.1), au lieu du plan d'adressage de l'agence (<code>10.20.20.0/24</code>) et des contrôleurs de domaine. Les trois sorties le confirment :
    <ul>
      <li><code>ipconfig /all</code> : adresse dans <code>192.168.1.0/24</code> et DNS 192.168.1.1, la box ;</li>
      <li><code>nslookup</code> : la box ne connaît pas la zone <code>ad.durand-transports.example</code> (« Non-existent domain ») ; l'enregistrement SRV qui annonce les contrôleurs est introuvable ;</li>
      <li><code>nltest /dsgetdc</code> : le localisateur de contrôleur de domaine, qui s'appuie sur ces enregistrements SRV, ne trouve aucun contrôleur.</li>
    </ul>
  </li>
  <li>La box résout parfaitement les noms Internet, d'où une navigation normale qui égare le diagnostic. Les utilisateurs habituels ouvrent une session grâce aux <strong>informations d'identification mises en cache</strong> sur le poste, après une longue attente de contrôleur, mais sans lecteurs réseau ni stratégies de groupe. La nouvelle collaboratrice n'a jamais ouvert de session sur ce poste : aucun cache, donc aucune ouverture possible sans contrôleur joignable.</li>
  <li><strong>Désactiver le serveur DHCP de la box</strong> et rétablir le DHCP de l'entreprise pour l'agence (adresses <code>10.20.20.0/24</code>, passerelle <code>10.20.20.254</code>, option 006 avec les contrôleurs <code>10.10.10.10</code> et <code>10.10.10.11</code>). Sur les postes, <code>ipconfig /release</code> puis <code>ipconfig /renew</code>. Ajouter à la procédure de remplacement de box une ligne « vérifier le DHCP de la box ». Règle d'or : un membre du domaine n'utilise <strong>que</strong> les contrôleurs comme serveurs DNS.</li>
  <li><code>nslookup -type=SRV _ldap._tcp.dc._msdcs.ad.durand-transports.example</code> doit renvoyer les enregistrements SRV de <code>srv-dc01</code> et <code>srv-dc02</code> sur le port 389 ; <code>nltest /dsgetdc:ad.durand-transports.example</code> doit renvoyer un contrôleur avec ses indicateurs (catalogue global, KDC, serveur de temps). Ce sont les deux premiers réflexes de diagnostic d'un problème d'annuaire.</li>
</ol>`
    },
    {
      titre: "Concevoir l'annuaire après un rachat",
      niveau: 3,
      enonce: `
<p>Transports Durand rachète Logistique Alpes, une société de 20 personnes à Chambéry, qui possède sa propre forêt <code>ad.logistique-alpes.example</code> avec un seul contrôleur sous Windows Server 2016. La direction veut : qu'à terme tout le monde soit dans un seul annuaire ; que, pendant la transition, les salariés de Chambéry accèdent aux partages de Lyon ; que les comptes soient synchronisés vers Microsoft 365 avec des identifiants de la forme <code>prenom.nom@durand-transports.example</code>. Un éditeur de logiciel de sauvegarde demande par ailleurs à étendre le schéma de la forêt Durand.</p>
<p>Répondez de façon argumentée :</p>
<ol>
  <li>Faut-il créer un domaine enfant <code>chambery.ad.durand-transports.example</code> pour la cible finale ? Que proposez-vous ?</li>
  <li>Quel type de relation mettez-vous en place pendant la transition, dans quel sens, et pourquoi pas une approbation interne à la forêt ?</li>
  <li>Comment représentez-vous Chambéry dans l'annuaire Durand : site, sous-réseau, contrôleur ? Un RODC est-il pertinent ?</li>
  <li>Quel est l'effet du niveau fonctionnel sur la reprise éventuelle du contrôleur 2016 de Chambéry dans la forêt Durand, sachant que le domaine Durand a été créé au niveau le plus élevé ?</li>
  <li>Que faut-il faire côté AD DS pour les identifiants Microsoft 365 ?</li>
  <li>Quelles précautions exigez-vous avant l'extension de schéma ?</li>
</ol>`,
      correction: `
<ol>
  <li><strong>Non.</strong> Pour une PME, la recommandation est <strong>une forêt, un domaine</strong> : un domaine enfant n'apporte aucune isolation réelle (la frontière de sécurité est la forêt) et ajoute des contrôleurs et de la complexité. Cible : migrer les comptes et les postes de Chambéry dans le domaine <code>ad.durand-transports.example</code>, rangés dans une UO <code>Chambery</code> (délégation au correspondant local et stratégies de groupe propres), puis retirer l'ancienne forêt.</li>
  <li>Une <strong>approbation entre les deux forêts</strong>, créée manuellement : approbation de forêt, ou approbation externe vers le seul domaine concerné (non transitive). Pour que les utilisateurs de Chambéry accèdent aux ressources de Lyon, le domaine Durand (qui détient les ressources) doit <strong>approuver</strong> le domaine de Logistique Alpes (qui détient les comptes). Les approbations parent-enfant et racine d'arborescence n'existent qu'à l'intérieur d'une forêt : deux forêts existantes ne peuvent pas être fusionnées par une approbation interne. C'est le cas typique de la fusion d'entreprises en attendant la migration des comptes.</li>
  <li>Un <strong>site</strong> <code>CHAMBERY</code> associé au sous-réseau de l'agence, relié au siège par un lien de sites, pour que les postes soient orientés vers le contrôleur le plus proche et que la réplication inter-sites soit planifiée (souvent ramenée de 180 à 15 minutes sur une bonne liaison). Avec 20 personnes et une bonne liaison, un contrôleur local n'est pas indispensable, comme à Grenoble. Un <strong>RODC</strong> ne se justifie que si le local est physiquement peu sûr et la liaison fragile : il ne contient qu'une copie non modifiable de l'annuaire et ne met en cache que les mots de passe autorisés.</li>
  <li>Le niveau fonctionnel indique la version la plus ancienne autorisée pour les contrôleurs. Le domaine Durand étant au niveau le plus élevé, un contrôleur sous Windows Server 2016 <strong>ne peut pas</strong> y être promu ; de toute façon, on ne reprend pas un serveur 2016 dont le support étendu s'achève en janvier 2027. Les comptes sont migrés, le vieux contrôleur est retiré.</li>
  <li>Ajouter le <strong>suffixe UPN</strong> <code>durand-transports.example</code> à la forêt (console Domaines et approbations Active Directory), l'attribuer aux comptes, puis synchroniser vers Entra ID avec Entra Connect Sync ou Cloud Sync. AD DS reste la source d'autorité ; la méthode d'authentification la plus courante est la synchronisation du hachage de mot de passe.</li>
  <li>Une extension de schéma concerne <strong>toute la forêt</strong>, est répliquée partout et est <strong>irréversible</strong>. Précautions : obtenir de l'éditeur la liste exacte des classes et attributs ajoutés ; vérifier que la réplication est saine ; s'assurer d'une sauvegarde récente de l'annuaire ; ajouter temporairement le compte d'administration au groupe <em>Administrateurs du schéma</em>, puis l'en retirer aussitôt : ce groupe doit rester vide en temps normal ; consigner l'opération.</li>
</ol>`
    }
  ],
  quiz: {
    seuil: 70,
    questions: [
      { q: "Dans le nom CN=Lucas Petit,OU=Utilisateurs,OU=Commercial,OU=Siege,DC=ad,DC=durand-transports,DC=example, quelle UO se trouve directement à la racine du domaine ?", choix: ["Utilisateurs", "Commercial", "Siege", "Lucas Petit"], bonne: 2, explication: "Un nom distinctif se lit de droite à gauche : après les composants DC du domaine vient OU=Siege, à la racine, puis Commercial, puis Utilisateurs. Lucas Petit est l'objet lui-même (CN)." },
      { q: "Quelle est la frontière de sécurité d'Active Directory ?", choix: ["La forêt", "Le domaine", "L'unité d'organisation", "Le site"], bonne: 0, explication: "Un administrateur d'un domaine peut, par des moyens techniques, prendre le contrôle des autres domaines de la même forêt. Pour isoler réellement deux entités, il faut deux forêts. L'UO sert à déléguer et le site représente un lieu physique." },
      { q: "Un compte d'utilisateur a été supprimé par erreur, puis recréé à l'identique. L'utilisateur n'accède plus à aucun partage. Pourquoi ?", choix: ["Le nouveau compte n'a pas encore été répliqué vers le serveur de fichiers, qui garde l'ancien en mémoire","Les listes de contrôle d'accès référencent l'ancien SID, différent de celui du nouveau compte", "Le mot de passe doit être changé à la première ouverture de session", "Le compte a été recréé dans le conteneur Users"], bonne: 1, explication: "Ce sont les SID, pas les noms, qui figurent dans les listes de contrôle d'accès. Le compte recréé reçoit un nouveau SID et ne retrouve aucun droit. On désactive un compte plutôt que de le supprimer à la hâte." },
      { q: "Pourquoi ne peut-on pas donner des droits NTFS sur un dossier à une unité d'organisation ?", choix: ["Parce qu'une UO n'existe que sur le contrôleur de domaine principal", "Parce que les UO ne sont pas répliquées vers le serveur de fichiers", "Parce que seuls les conteneurs par défaut Users et Computers peuvent recevoir des droits sur les fichiers et dossiers des serveurs membres","Parce qu'une UO n'est pas un groupe de sécurité : elle sert à ranger, déléguer et lier des GPO"], bonne: 3, explication: "Une UO est un conteneur d'administration ; les droits d'accès se donnent à des groupes de sécurité. Les UO sont répliquées comme tout le domaine, et les conteneurs par défaut ne reçoivent pas non plus de droits NTFS." },
      { q: "Quelle affirmation sur la réplication entre SRV-DC01 et SRV-DC02 est exacte ?", choix: ["Seul SRV-DC01 accepte les modifications, SRV-DC02 en reçoit une copie", "Les deux contrôleurs acceptent les modifications et se les répliquent mutuellement", "Les modifications ne sont répliquées qu'une fois par nuit", "Il faut lancer la réplication à la main après chaque modification"], bonne: 1, explication: "Le modèle est multi-maîtres : tout contrôleur (hors RODC) accepte les modifications, numérotées par un USN, puis les réplique. Dans un même site, la notification a lieu une quinzaine de secondes après la modification." },
      { q: "Un poste de Grenoble s'authentifie auprès d'un contrôleur d'un autre pays, à travers une liaison lente. Quelle est la cause la plus probable ?", choix: ["Le sous-réseau de l'agence n'est déclaré dans aucun site", "Le catalogue global est désactivé", "Le niveau fonctionnel est trop ancien", "Le poste utilise NTLM"], bonne: 0, explication: "Les sites, définis par des sous-réseaux, orientent chaque poste vers un contrôleur proche. Un poste dont le sous-réseau n'appartient à aucun site peut s'authentifier sur n'importe quel contrôleur de la forêt, y compris très éloigné." },
      { q: "Dans une forêt à domaine unique, combien de contrôleurs de domaine devraient être catalogues globaux ?", choix: ["Un seul, l'émulateur PDC", "Aucun, le catalogue global ne sert qu'aux forêts à plusieurs domaines", "Tous", "Un par site seulement s'il y a plus de 50 utilisateurs"], bonne: 2, explication: "La règle est simple : tous les contrôleurs sont catalogues globaux, ce qui est le réglage par défaut lors de la promotion. Le catalogue global intervient aussi à l'ouverture de session pour les groupes universels." },
      { q: "Avec quelle clé le KDC chiffre-t-il le TGT remis au poste ?", choix: ["Une clé dérivée du mot de passe de l'utilisateur", "La clé du compte d'ordinateur du poste", "La clé du compte d'ordinateur du serveur de fichiers", "La clé du compte krbtgt"], bonne: 3, explication: "Le TGT est chiffré avec la clé du compte krbtgt, que seul le KDC connaît. La clé dérivée du mot de passe sert à chiffrer l'horodatage de l'AS-REQ ; la clé du compte d'ordinateur du serveur chiffre le ticket de service." },
      { q: "Un poste dont l'horloge avance de 8 minutes ne parvient plus à ouvrir de session sur le domaine. Quel mécanisme explique l'échec ?", choix: ["Le TGT n'est valable que 5 minutes", "Kerberos refuse par défaut un écart d'horloge supérieur à 5 minutes, pour se protéger du rejeu", "Le serveur DNS du contrôleur refuse les mises à jour dynamiques et les requêtes des postes dont l'horloge est mal synchronisée","La réplication entre contrôleurs s'interrompt"], bonne: 1, explication: "L'AS-REQ contient un horodatage chiffré ; au-delà de 5 minutes d'écart par défaut, le KDC le rejette, ce qui empêche le rejeu d'une demande capturée. Le TGT, lui, est valable 10 heures par défaut." },
      { q: "Ajouté à un groupe à 9 h, un utilisateur dont la session est ouverte depuis 8 h n'accède pas encore à la ressource. Que lui demandez-vous ?", choix: ["De redémarrer le serveur de fichiers", "De changer son mot de passe", "De fermer puis rouvrir sa session, ou de purger ses tickets avec klist purge", "D'attendre la prochaine réplication inter-sites, planifiée toutes les 180 minutes par défaut, avant de réessayer"], bonne: 2, explication: "L'appartenance aux groupes figure dans les tickets Kerberos délivrés avant l'ajout. Une nouvelle ouverture de session, ou la purge des tickets, fait délivrer des tickets qui contiennent le nouveau groupe." },
      { q: "Par quel moyen un poste trouve-t-il les contrôleurs de son domaine ?", choix: ["En interrogeant les enregistrements SRV de la zone DNS du domaine", "Par une diffusion NetBIOS sur le réseau local", "En lisant le fichier hosts du poste", "Grâce à l'option 003 du DHCP"], bonne: 0, explication: "Le localisateur de contrôleur de domaine interroge le DNS (par exemple _ldap._tcp.dc._msdcs.<domaine>) ; les enregistrements SRV donnent nom et port. L'option 003 du DHCP est la passerelle par défaut." },
      { q: "Un technicien propose d'ajouter le résolveur de l'opérateur en second DNS sur les postes du domaine « pour la redondance ». Que répondez-vous ?", choix: ["C'est une bonne pratique si les contrôleurs sont en premier", "C'est acceptable sur les postes de travail, à condition de ne jamais le faire sur les serveurs membres ni sur les contrôleurs de domaine","C'est indispensable pour accéder à Internet", "Non : les membres du domaine n'utilisent que les contrôleurs comme DNS ; Internet est résolu par leurs redirecteurs"], bonne: 3, explication: "Un résolveur externe ne connaît pas la zone du domaine : si le poste l'interroge, la localisation des contrôleurs échoue. La redondance vient du second contrôleur, et les noms Internet sont résolus par les redirecteurs configurés sur les contrôleurs." },
      { q: "Quelle affirmation sur Microsoft Entra ID est exacte ?", choix: ["C'est AD DS hébergé dans Azure, avec les mêmes UO et GPO", "Il utilise des protocoles web (OAuth 2.0, OpenID Connect, SAML) et peut recevoir les comptes d'AD DS synchronisés par Entra Connect", "Il remplace obligatoirement AD DS dès qu'on souscrit à Microsoft 365, et les contrôleurs de domaine locaux doivent alors être rétrogradés","Il authentifie les postes du domaine avec Kerberos et NTLM"], bonne: 1, explication: "Entra ID est un service d'identité cloud distinct d'AD DS, sans UO ni GPO, fondé sur des protocoles web. La plupart des PME gardent AD DS comme source d'autorité et synchronisent leurs comptes avec Entra Connect Sync ou Cloud Sync." }
    ]
  },
  tp: {
    titre: "Préparer la conception de l'annuaire et simuler la localisation d'un contrôleur par le DNS",
    duree: "1 h 30",
    objectif: "Rédiger la fiche de conception de l'annuaire de Transports Durand, manipuler des noms distinctifs, puis reproduire dans une zone DNS de test les enregistrements SRV qu'un contrôleur de domaine publie, pour constater qu'un client ne trouve ces informations que s'il interroge le bon serveur DNS.",
    materiel: [
      "Les VM SRV-DC01 (Expérience de bureau) et SRV-DC02 (Server Core) préparées au TP de m10-c01, non encore promues",
      "Réseau interne VirtualBox LAB",
      "TrustedHosts de SRV-DC01 contenant 10.10.10.11 (TP de m10-c01)",
      "Un éditeur de texte pour la fiche de conception"
    ],
    etapes: [
      { titre: "Rédiger la fiche de conception de l'annuaire", html: `
<p>Avant toute promotion, on fige les choix difficiles à changer ensuite. Complétez la fiche suivante en justifiant chaque ligne avec le cours :</p>
<pre class="schema">Forêt / domaines         : 1 forêt, 1 domaine
Nom DNS du domaine       : ad.durand-transports.example   (pourquoi pas durand.local ?)
Nom NetBIOS              : DURAND
Niveau fonctionnel       : le plus élevé disponible        (pourquoi ?)
Contrôleurs              : SRV-DC01 10.10.10.10 / SRV-DC02 10.10.10.11, tous deux DNS et GC
Sites / sous-réseaux     : LYON-SIEGE 10.10.0.0/16 ; GRENOBLE-AGENCE 10.20.0.0/16
Réplication inter-sites  : lien DEFAULTIPSITELINK ramené à 15 min
DNS des membres          : 10.10.10.10 et 10.10.10.11 uniquement
UO de premier niveau     : Siege, Grenoble, Serveurs, Groupes, Administration
Suffixe UPN Microsoft 365: durand-transports.example
RODC à Grenoble          : oui / non                       (justifier)</pre>` },
      { titre: "Décomposer des noms distinctifs avec PowerShell", html: `
<p>Sur <code>SRV-DC01</code>, ouvrez PowerShell. Sans annuaire, vous pouvez déjà manipuler des noms distinctifs comme du texte :</p>
<pre><code class="lang-powershell">$dn = 'CN=Julien Martin,OU=Utilisateurs,OU=Comptabilite,OU=Siege,DC=ad,DC=durand-transports,DC=example'
$parties = $dn -split ','
$parties
# Composants du domaine, reconstitués en nom DNS
($parties | Where-Object { $_ -like 'DC=*' } | ForEach-Object { $_.Substring(3) }) -join '.'
# Unités d'organisation, de la racine vers l'objet
$uo = $parties | Where-Object { $_ -like 'OU=*' } | ForEach-Object { $_.Substring(3) }
[array]::Reverse($uo)
$uo -join ' &gt; '</code></pre>
<p>Vous devez obtenir <code>ad.durand-transports.example</code> puis <code>Siege &gt; Comptabilite &gt; Utilisateurs</code>. Recommencez avec le nom distinctif de Sandrine Bernard que vous avez écrit à l'exercice 1. Cette méthode simple ne convient pas aux noms qui contiennent une virgule échappée ; les cmdlets du module ActiveDirectory, vues à partir de m10-c03, manipulent les noms distinctifs sans ce risque.</p>` },
      { titre: "Créer une zone DNS de test sur SRV-DC01", html: `
<p>Pour observer le mécanisme de localisation sans créer le vrai domaine, installez le rôle DNS sur <code>SRV-DC01</code> et créez une zone de test, <strong>différente</strong> du futur domaine pour ne pas gêner la promotion en m10-c03 :</p>
<pre><code class="lang-powershell">Install-WindowsFeature -Name DNS -IncludeManagementTools
Add-DnsServerPrimaryZone -Name 'labo-c02.example' -ZoneFile 'labo-c02.example.dns'
Add-DnsServerResourceRecordA -ZoneName 'labo-c02.example' -Name 'srv-dc01' -IPv4Address '10.10.10.10'</code></pre>
<p>Ajoutez ensuite, à la main, les enregistrements SRV qu'un contrôleur publierait lui-même lors de sa promotion :</p>
<pre><code class="lang-powershell">$cible = 'srv-dc01.labo-c02.example'
Add-DnsServerResourceRecord -Srv -ZoneName 'labo-c02.example' -Name '_ldap._tcp.dc._msdcs' -DomainName $cible -Priority 0 -Weight 100 -Port 389
Add-DnsServerResourceRecord -Srv -ZoneName 'labo-c02.example' -Name '_kerberos._tcp' -DomainName $cible -Priority 0 -Weight 100 -Port 88
Add-DnsServerResourceRecord -Srv -ZoneName 'labo-c02.example' -Name '_gc._tcp' -DomainName $cible -Priority 0 -Weight 100 -Port 3268
Get-DnsServerResourceRecord -ZoneName 'labo-c02.example' -RRType SRV</code></pre>
<p>Repérez dans la console DNS (menu Outils du Gestionnaire de serveur) l'arborescence créée par les noms à plusieurs étiquettes : <code>_msdcs</code>, <code>dc</code>, <code>_tcp</code>.</p>` },
      { titre: "Interroger les enregistrements SRV depuis SRV-DC02", html: `
<p>Sur <code>SRV-DC02</code> (option 15 de <code>sconfig</code>), le serveur DNS configuré est <code>10.10.10.10</code> depuis le TP précédent. Interrogez la zone de test comme le ferait le localisateur d'un poste :</p>
<pre><code class="lang-powershell">Get-DnsClientServerAddress -AddressFamily IPv4
Resolve-DnsName -Name '_ldap._tcp.dc._msdcs.labo-c02.example' -Type SRV
Resolve-DnsName -Name '_gc._tcp.labo-c02.example' -Type SRV
nslookup -type=SRV _kerberos._tcp.labo-c02.example</code></pre>
<p>Relevez pour chaque réponse : le nom cible, le port, la priorité, le poids, et l'adresse fournie en section additionnelle. Notez à quel service correspond chaque port (389 LDAP, 88 Kerberos, 3268 catalogue global).</p>` },
      { titre: "Reproduire la panne de la box", html: `
<p>Toujours sur <code>SRV-DC02</code>, remplacez le serveur DNS par une adresse qui ne connaît pas la zone (ici une adresse de documentation qui ne répond pas, comme le ferait un résolveur extérieur) et recommencez :</p>
<pre><code class="lang-powershell">$carte = (Get-NetAdapter | Where-Object Status -eq 'Up').Name
Set-DnsClientServerAddress -InterfaceAlias $carte -ServerAddresses 192.0.2.53
Clear-DnsClientCache
Resolve-DnsName -Name '_ldap._tcp.dc._msdcs.labo-c02.example' -Type SRV</code></pre>
<p>La requête échoue : un client qui n'interroge pas le serveur DNS hébergeant la zone ne trouve aucun contrôleur, exactement comme les postes de l'agence de l'exercice 4. Rétablissez ensuite la configuration :</p>
<pre><code class="lang-powershell">Set-DnsClientServerAddress -InterfaceAlias $carte -ServerAddresses 10.10.10.10
Clear-DnsClientCache
Resolve-DnsName -Name '_ldap._tcp.dc._msdcs.labo-c02.example' -Type SRV</code></pre>` },
      { titre: "Mesurer l'écart d'horloge entre les deux serveurs", html: `
<p>Kerberos tolère 5 minutes d'écart par défaut. Mesurez l'écart actuel entre vos deux serveurs depuis <code>SRV-DC01</code> :</p>
<pre><code class="lang-powershell">$cred = Get-Credential -UserName 'SRV-DC02&#92;Administrateur' -Message 'Compte local de SRV-DC02'
$distant = Invoke-Command -ComputerName 10.10.10.11 -Credential $cred -ScriptBlock { Get-Date }
$local = Get-Date
'Écart : {0:N1} secondes' -f ($local - $distant).TotalSeconds
w32tm /query /status</code></pre>
<p>Les deux serveurs étant encore en groupe de travail, leur heure vient de l'hyperviseur ou d'une source externe, et non de la hiérarchie du domaine. Notez l'écart mesuré et la source indiquée par <code>w32tm</code> : vous comparerez avec la situation après la création du domaine (hiérarchie postes, contrôleurs, émulateur PDC, détaillée en m10-c07).</p>` },
      { titre: "Nettoyer avant la promotion", html: `
<p>Supprimez la zone de test pour laisser un serveur DNS propre à la promotion du chapitre m10-c03 :</p>
<pre><code class="lang-powershell">Remove-DnsServerZone -Name 'labo-c02.example' -Force
Get-DnsServerZone</code></pre>
<p>Le rôle DNS peut rester installé : la promotion de <code>SRV-DC01</code> créera elle-même la zone <code>ad.durand-transports.example</code>, intégrée à l'annuaire, et y enregistrera automatiquement les SRV que vous venez de créer à la main.</p>` }
    ],
    verification: [
      "La fiche de conception est complète et chaque choix (nom en sous-domaine, une forêt un domaine, niveau fonctionnel, RODC) est justifié",
      "Le script de décomposition renvoie ad.durand-transports.example et Siege > Comptabilite > Utilisateurs",
      "Resolve-DnsName depuis SRV-DC02 renvoie les trois enregistrements SRV avec les ports 389, 88 et 3268",
      "Avec 192.0.2.53 comme DNS, la résolution SRV échoue, puis réussit de nouveau après le retour à 10.10.10.10",
      "L'écart d'horloge entre SRV-DC01 et SRV-DC02 est mesuré et noté, et la zone labo-c02.example est supprimée"
    ],
    pourAllerPlusLoin: `
<p>Ajoutez dans la zone de test un second jeu d'enregistrements SRV pointant vers <code>srv-dc02.labo-c02.example</code> (après avoir créé son enregistrement A), avec la même priorité et le même poids, puis répétez plusieurs fois <code>Resolve-DnsName</code> depuis <code>SRV-DC02</code> : observez l'ordre des réponses. Rédigez ensuite une page comparant, pour Transports Durand, ce que l'entreprise gagnerait et perdrait à passer ses postes en jonction Entra ID gérée par Intune plutôt qu'en jonction au domaine, en vous appuyant sur le tableau AD DS / Entra ID du cours et sur le cas du cabinet d'architectes.</p>`
  }
});

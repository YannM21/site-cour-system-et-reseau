COURSE.registerExos({
  id: "m11-c06",
  exercices: [
    {
      titre: "Classer des offres et reconnaître le cloud",
      niveau: 1,
      enonce: `
<ol>
  <li>Classez chaque offre en IaaS, PaaS ou SaaS :
    <ul>
      <li>a. Microsoft 365 (messagerie, Teams, SharePoint) ;</li>
      <li>b. une machine virtuelle Azure sous Windows Server 2025 ;</li>
      <li>c. une base PostgreSQL managée chez un fournisseur européen ;</li>
      <li>d. un logiciel de gestion de flotte de camions utilisé par navigateur ;</li>
      <li>e. une instance Scaleway sous Debian 13 ;</li>
      <li>f. Azure App Service, qui héberge une application web sans serveur à administrer.</li>
    </ul>
  </li>
  <li>Un hébergeur propose un serveur dédié loué à l'année : la commande se fait par bon de commande, l'installation est réalisée par un technicien sous cinq jours ouvrés, et le prix est forfaitaire. Est-ce du cloud ? Appuyez-vous sur les cinq caractéristiques.</li>
  <li>Transports Durand garde l'annuaire, les fichiers et l'application de tournées sur SRV-HV01, et utilise Microsoft 365. Quel modèle de déploiement est-ce ? Quel outil relie les deux mondes, dans quel sens, et quelle conséquence pour le helpdesk ?</li>
</ol>`,
      correction: `
<ol>
  <li>a. <strong>SaaS</strong> ; b. <strong>IaaS</strong> (le client gère le système et les applications) ; c. <strong>PaaS</strong> (base managée, aucun système à administrer) ; d. <strong>SaaS</strong> ; e. <strong>IaaS</strong> ; f. <strong>PaaS</strong>.</li>
  <li>Non, c'est de l'hébergement classique. Il manque le <strong>libre-service à la demande</strong> (un technicien intervient, en jours et non en minutes), l'<strong>élasticité</strong> (on ne réduit ni n'augmente les ressources à volonté) et le <strong>service mesuré</strong> (forfait annuel, pas de facturation à l'usage). L'accès par le réseau ne suffit pas à faire du cloud ; la mutualisation est même absente, le serveur étant dédié.</li>
  <li>Un <strong>cloud hybride</strong> : infrastructure sur site et SaaS, reliés par le réseau et par l'identité. <strong>Microsoft Entra Connect Sync</strong> (ou l'agent Entra Cloud Sync) recopie les comptes de l'AD local <strong>vers</strong> Entra ID, par une connexion sortante en HTTPS ; l'utilisateur garde le même identifiant et le même mot de passe. Pour le helpdesk, un compte <strong>synchronisé se modifie dans l'AD local</strong> : le portail cloud refuse la plupart des modifications sur ces comptes.</li>
</ol>`
    },
    {
      titre: "Appliquer le modèle de responsabilité partagée",
      niveau: 2,
      enonce: `
<p>Pour chaque incident, dites qui en porte la responsabilité (client ou fournisseur) selon le modèle de responsabilité partagée, et ce qu'il fallait faire.</p>
<ol>
  <li>Une VM IaaS Windows Server louée par Transports Durand pour un test est compromise : elle n'avait reçu aucune mise à jour depuis quatre mois et le port du bureau à distance était ouvert à tout Internet.</li>
  <li>Une panne électrique d'un centre de données du fournisseur interrompt Exchange Online pendant deux heures.</li>
  <li>Le compte de l.petit, protégé par un mot de passe simple et sans MFA, est utilisé par un attaquant pour envoyer des courriels frauduleux depuis Microsoft 365.</li>
  <li>Le compte d'un commercial parti il y a cinq mois a été supprimé pour libérer sa licence. Trois mois plus tard, un litige oblige à retrouver ses échanges : la boîte et le OneDrive ont été purgés.</li>
  <li>Un rançongiciel sur le poste d'un comptable chiffre les fichiers de son OneDrive, aussitôt synchronisés dans le cloud.</li>
</ol>
<p>Enfin, résumez en une phrase la différence entre « disponible » et « sauvegardé ».</p>`,
      correction: `
<ol>
  <li><strong>Client</strong>. En IaaS, les mises à jour du système et l'exposition réseau sont à la charge du client. Il fallait appliquer les mises à jour comme sur un serveur local, ne pas exposer le bureau à distance à Internet (filtrage par adresse source, accès par VPN ou bastion) et supprimer la VM à la fin du test.</li>
  <li><strong>Fournisseur</strong> : la disponibilité du centre de données relève de la sécurité <em>du</em> cloud. Côté client, le bon réflexe est de consulter l'état du service dans le centre d'administration Microsoft 365 et d'informer les utilisateurs, sans chercher à dépanner les postes.</li>
  <li><strong>Client</strong> : comptes, mots de passe, MFA et droits restent toujours au client, quel que soit le modèle. Il fallait imposer la MFA et une politique de mots de passe ; maintenant, il faut bloquer le compte, réinitialiser le mot de passe, révoquer les sessions et rechercher les règles de transfert ajoutées par l'attaquant.</li>
  <li><strong>Client</strong>. Les corbeilles et les délais de rétention après suppression sont limités dans le temps (de l'ordre de quelques semaines) ; Microsoft ne « sauvegarde pas tout ». Il fallait intégrer à la procédure de départ la conversion de la boîte en boîte partagée, une stratégie de rétention et une sauvegarde externe de Microsoft 365.</li>
  <li><strong>Client</strong>. Le service a fonctionné comme prévu : il a synchronisé fidèlement les fichiers chiffrés. La règle 3-2-1 (m12-c01) s'applique aussi aux données SaaS : sauvegarde indépendante, versionnée et isolée.</li>
</ol>
<p>Un service SaaS est conçu pour être <strong>disponible</strong> (il survit à une panne matérielle en répliquant les données), pas pour être <strong>sauvegardé</strong> contre ce que fait le client lui-même : suppression, compromission ou chiffrement sont répliqués.</p>`
    },
    {
      titre: "Estimer et maîtriser une facture IaaS",
      niveau: 2,
      enonce: `
<p>Transports Durand teste en IaaS une nouvelle version de l'application de tournées. On retient un <strong>tarif hypothétique</strong> de 0,10 euro de l'heure de calcul par VM, et l'on considère qu'un mois compte 730 heures.</p>
<ol>
  <li>Le prestataire crée cinq VM de test, allumées en permanence. Calculez le coût mensuel du calcul.</li>
  <li>Les testeurs ne travaillent que 11 heures par jour, 20 jours par mois. Calculez le coût si les VM sont arrêtées en dehors de ces heures, et l'économie annuelle.</li>
  <li>Le prestataire « arrête » les VM le soir par la commande d'arrêt de Windows, depuis l'intérieur des VM. La facture ne baisse pas. Pourquoi ?</li>
  <li>Une fois les VM correctement arrêtées, la facture n'est pas nulle. Quels postes continuent d'être facturés ?</li>
  <li>À la fin du projet, il faut rapatrier 2 To de données de test. Quel poste de coût faut-il anticiper ?</li>
  <li>Proposez cinq mesures de maîtrise des coûts à mettre en place dès la création de l'abonnement.</li>
</ol>`,
      correction: `
<ol>
  <li>0,10 × 730 = 73 euros par VM et par mois ; 5 × 73 = <strong>365 euros par mois</strong>.</li>
  <li>11 × 20 = 220 heures par mois ; 0,10 × 220 = 22 euros par VM ; 5 × 22 = <strong>110 euros par mois</strong>. Économie : 365 − 110 = 255 euros par mois, soit <strong>3 060 euros par an</strong>.</li>
  <li>Une VM arrêtée depuis l'intérieur du système invité reste <strong>« allouée »</strong> chez le fournisseur et continue d'être facturée. Seul l'arrêt depuis le portail, qui la <strong>libère</strong>, suspend le coût du calcul (cas réel du bureau d'études).</li>
  <li>Le <strong>stockage</strong> (disques, instantanés, images), les <strong>adresses IP publiques</strong> réservées, même inutilisées, et les éventuelles <strong>options</strong> de support ou de sauvegarde. Les licences sont incluses dans le prix horaire ou apportées par le client.</li>
  <li>Le <strong>trafic sortant</strong> (<em>egress</em>) : faire entrer des données dans le cloud est généralement gratuit, les en faire sortir est souvent payant au gigaoctet. C'est aussi un élément de la <strong>réversibilité</strong>, à chiffrer avant de signer.</li>
  <li>
    <ul>
      <li>Un budget mensuel avec alertes par courriel (par exemple à 50, 80 et 100 %).</li>
      <li>Des étiquettes (<em>tags</em>) sur chaque ressource : service et responsable.</li>
      <li>L'arrêt planifié (et libérant) des VM de test en dehors des heures de travail.</li>
      <li>Le regroupement des ressources de test dans un groupe que l'on supprime en une fois à la fin du projet.</li>
      <li>Une revue mensuelle de la facture : c'est la démarche FinOps. Pour une charge stable sur plusieurs années, des instances réservées sur un ou trois ans réduisent le prix horaire.</li>
    </ul>
  </li>
</ol>`
    },
    {
      titre: "Traiter des tickets Microsoft 365 et conseiller un choix de fournisseur",
      niveau: 3,
      enonce: `
<p><strong>Partie A.</strong> Quatre tickets arrivent au helpdesk de Transports Durand, dont les comptes sont synchronisés depuis l'AD local.</p>
<ol>
  <li>Dix utilisateurs du siège et deux de Grenoble signalent en même temps que « Teams ne marche pas ».</li>
  <li>j.martin n'a plus accès à sa messagerie depuis ce matin.</li>
  <li>Un appelant se présente comme s.bernard, en déplacement : « J'ai changé de téléphone, je ne reçois plus la demande MFA, il me faut un accès tout de suite. »</li>
  <li>l.petit a oublié son mot de passe ; un collègue propose de le réinitialiser dans le portail Entra ID.</li>
</ol>
<p>Pour chacun, donnez votre premier réflexe. Écrivez ensuite le script PowerShell qui vérifie, pour j.martin, si le compte est activé et synchronisé, et quelles licences lui sont attribuées, avec des droits en lecture seulement. Quel rôle Entra ID attribuez-vous au technicien de helpdesk ?</p>
<p><strong>Partie B.</strong> La direction envisage d'héberger dans le cloud l'application de suivi des tournées, qui contient les noms et adresses des clients. Un consultant affirme : « Vous êtes obligés de prendre une offre SecNumCloud, et de toute façon le cloud européen vous protège du Cloud Act. »</p>
<ol start="5">
  <li>Corrigez ces deux affirmations.</li>
  <li>Listez les critères de choix à présenter à la direction.</li>
</ol>`,
      correction: `
<ol>
  <li>Plusieurs sites touchés en même temps : consulter d'abord l'<strong>état du service</strong> dans le centre d'administration Microsoft 365. Une panne générale ne se répare pas sur les postes ; on informe les utilisateurs et l'on suit l'incident.</li>
  <li>Vérifier que le compte est <strong>actif</strong>, <strong>non bloqué</strong>, et qu'une <strong>licence comprenant Exchange Online</strong> lui est attribuée (une licence retirée par erreur coupe la messagerie).</li>
  <li>Scénario d'attaque classique : ne rien modifier sous la pression. Vérifier l'identité par un <strong>canal indépendant</strong> (rappel sur le numéro connu de l'annuaire, validation par son responsable), puis seulement demander un nouvel enregistrement des méthodes d'authentification, et tracer la demande dans le ticket.</li>
  <li>Le compte est synchronisé : il se modifie dans l'<strong>AD local</strong> ; le portail refuse la plupart des modifications sur ces comptes. Réinitialisation dans l'AD (après vérification d'identité), ou réinitialisation en libre-service si l'écriture différée (<em>password writeback</em>) est activée.</li>
</ol>
<pre><code class="lang-powershell">Connect-MgGraph -Scopes "User.Read.All"
Get-MgUser -UserId "j.martin@durand-transports.example" -Property DisplayName, AccountEnabled, OnPremisesSyncEnabled |
  Select-Object DisplayName, AccountEnabled, OnPremisesSyncEnabled
Get-MgUserLicenseDetail -UserId "j.martin@durand-transports.example" | Select-Object SkuPartNumber
Disconnect-MgGraph</code></pre>
<p>Le module Microsoft Graph remplace MSOnline et AzureAD, retirés ; <code>-Property</code> est nécessaire pour obtenir <code>AccountEnabled</code> et <code>OnPremisesSyncEnabled</code>. Rôle : <strong>administrateur du support technique</strong> ou administrateur des utilisateurs selon les tâches, jamais administrateur général pour un usage courant (moindre privilège, m13-c05).</p>
<ol start="5">
  <li>Une PME de transport n'a en général <strong>aucune obligation</strong> de recourir à une offre SecNumCloud ; elle doit respecter le <strong>RGPD</strong> : savoir où sont hébergées les données, encadrer le contrat avec le fournisseur (sous-traitant) et vérifier les transferts hors de l'Union européenne. Quant au Cloud Act, c'est le <strong>droit applicable au fournisseur</strong> qui compte, pas la localisation : un fournisseur soumis au droit américain peut être contraint de transmettre des données stockées en Europe. SecNumCloud, dans sa version actuelle, impose justement une protection contre les lois non européennes ; la liste des offres qualifiées publiée par l'ANSSI fait seule foi.</li>
  <li>Critères : modèle de service visé (IaaS, PaaS ou SaaS) et répartition des responsabilités qui en découle ; <strong>localisation des données et droit applicable</strong> au fournisseur ; conformité RGPD du contrat ; <strong>coût total</strong> (calcul, stockage, IP, trafic sortant, licences, support, sauvegarde) avec budget et alertes ; <strong>réversibilité</strong> (clause contractuelle, formats d'export, délai et coût de sortie, dépendance aux services propres au fournisseur) ; sauvegarde des données hors du fournisseur ; qualité de la connexion Internet du siège et de l'agence, dont dépendra l'application ; compétences de l'équipe. Les informations commerciales se datent et se font confirmer par des devis.</li>
</ol>`
    }
  ],
  quiz: {
    seuil: 70,
    questions: [
      { q: "Laquelle de ces caractéristiques fait partie de la définition du cloud par le NIST ?", choix: ["L'hébergement en Europe", "Le libre-service à la demande", "Le paiement annuel forfaitaire", "Le support téléphonique 24 h sur 24"], bonne: 1, explication: "Les cinq caractéristiques sont le libre-service à la demande, l'accès par le réseau, la mutualisation, l'élasticité et le service mesuré. La localisation et le support ne font pas partie de la définition." },
      { q: "Une base PostgreSQL managée, sans système d'exploitation à administrer, relève de quel modèle ?", choix: ["IaaS", "SaaS", "PaaS"], bonne: 2, explication: "Le fournisseur gère le système et le moteur ; le client fournit ses données et règle la plateforme : c'est du PaaS. En IaaS, le client installerait lui-même PostgreSQL sur une VM." },
      { q: "Dans une VM IaaS, qui applique les mises à jour du système d'exploitation ?", choix: ["Le client", "Le fournisseur", "Le fournisseur, si l'option est payée", "Personne : elles sont automatiques"], bonne: 0, explication: "En IaaS, le fournisseur gère le matériel et l'hyperviseur ; système, applications, pare-feu et données sont à la charge du client, comme sur un serveur local." },
      { q: "Quelle responsabilité reste au client quel que soit le modèle de service ?", choix: ["La disponibilité du centre de données", "Les mises à jour de l'hyperviseur", "Le remplacement des disques défaillants", "Les comptes, les accès et les données"], bonne: 3, explication: "Données, identités et accès restent toujours sous la responsabilité du client, en IaaS comme en SaaS. Le reste se répartit selon le modèle." },
      { q: "Pourquoi faut-il une sauvegarde externe des données Microsoft 365 ?", choix: ["Parce que Microsoft 365 ne réplique pas les données", "Parce que la rétention est limitée et qu'une suppression ou un chiffrement est répliqué", "Parce que la loi l'impose à toutes les entreprises", "Parce qu'Exchange Online n'a pas de corbeille"], bonne: 1, explication: "Le service est disponible (répliqué entre centres), mais il ne protège pas contre les actions du client : suppression, compte compromis, rançongiciel, purge à la fin de la rétention." },
      { q: "Un mot de passe oublié concerne un compte synchronisé depuis l'AD local, sans écriture différée. Où le réinitialisez-vous ?", choix: ["Dans le portail Entra ID", "Dans le centre d'administration Exchange", "Dans l'Active Directory local", "Dans Microsoft Graph uniquement"], bonne: 2, explication: "Un compte synchronisé se modifie dans l'AD local ; le portail cloud refuse la plupart des modifications. Avec l'écriture différée (password writeback), la réinitialisation en libre-service devient possible." },
      { q: "Un appelant pressé demande la réinitialisation de sa MFA. Que faites-vous d'abord ?", choix: ["Vous la réinitialisez pour ne pas bloquer son travail", "Vous désactivez la MFA le temps de son déplacement", "Vous lui envoyez un nouveau mot de passe par SMS", "Vous vérifiez son identité par un canal indépendant"], bonne: 3, explication: "C'est un scénario d'attaque classique. On rappelle le numéro connu de l'annuaire ou l'on obtient la validation du responsable avant de toucher aux méthodes d'authentification, et l'on trace la demande." },
      { q: "Une VM Azure arrêtée par la commande d'arrêt de Windows continue d'être facturée. Pourquoi ?", choix: ["Elle reste allouée : seul l'arrêt depuis le portail la libère", "Windows redémarre automatiquement la VM", "Le fournisseur facture toujours au mois entier", "Les VM Windows ne peuvent jamais être arrêtées"], bonne: 0, explication: "Arrêtée depuis l'invité, la VM reste allouée chez le fournisseur, et le calcul est facturé. L'arrêt depuis le portail la libère ; stockage et IP publiques restent facturés." },
      { q: "Le fournisseur d'une entreprise est soumis au droit américain mais stocke ses données à Paris. Que permet le Cloud Act ?", choix: ["Rien : les données sont protégées par leur localisation", "Seulement l'accès aux données de citoyens américains", "D'exiger du fournisseur la transmission de ces données", "Uniquement l'accès aux métadonnées"], bonne: 2, explication: "Le Cloud Act a une portée extraterritoriale : c'est le droit applicable au fournisseur qui compte, pas la localisation. SecNumCloud impose une protection contre ces lois non européennes." },
      { q: "Quel module PowerShell utiliser aujourd'hui pour interroger les comptes Entra ID ?", choix: ["MSOnline", "AzureAD", "ActiveDirectory", "Microsoft.Graph"], bonne: 3, explication: "MSOnline et AzureAD sont retirés par Microsoft. Le module ActiveDirectory interroge l'AD local, pas Entra ID. On utilise Microsoft.Graph (Connect-MgGraph, Get-MgUser)." }
    ]
  },
  tp: {
    titre: "Préparer le volet cloud du dossier d'architecture de Transports Durand",
    duree: "1 h 30",
    objectif: "Sans compte cloud payant, classer les services de Transports Durand, établir la matrice de responsabilités, chiffrer un scénario IaaS avec un tarif hypothétique, préparer l'outil PowerShell du helpdesk et rédiger la procédure de départ d'un salarié pour Microsoft 365.",
    materiel: [
      "Un poste Windows 11 avec Windows PowerShell 5.1 et un accès à Internet",
      "Un tableur (LibreOffice Calc ou Excel)",
      "Le cours m11-c06 et le référentiel du laboratoire de Transports Durand"
    ],
    etapes: [
      { titre: "Inventorier et classer les services", html: `
<p>Dans le tableur, listez les services de Transports Durand : annuaire (SRV-DC01, SRV-DC02), fichiers (SRV-FIC01), application de tournées (SRV-LNX01), supervision (SRV-SUP01), sauvegarde (SRV-SAV01), messagerie, Teams et bureautique (Microsoft 365). Pour chacun, indiquez : sur site ou cloud, modèle (IaaS, PaaS, SaaS ou sans objet), et le modèle de déploiement global de l'entreprise. Ajoutez un service hypothétique que la direction envisage de déplacer, l'application de tournées en IaaS.</p>` },
      { titre: "Établir la matrice de responsabilités", html: `
<p>Pour Microsoft 365 (SaaS) et pour l'application de tournées en IaaS, construisez le tableau suivant en indiquant « client » ou « fournisseur » :</p>
<table>
  <thead><tr><th>Tâche</th><th>Microsoft 365</th><th>Application en IaaS</th></tr></thead>
  <tbody>
    <tr><td>Mises à jour du système</td><td></td><td></td></tr>
    <tr><td>Exposition réseau, pare-feu</td><td></td><td></td></tr>
    <tr><td>Comptes, MFA, droits</td><td></td><td></td></tr>
    <tr><td>Sauvegarde des données</td><td></td><td></td></tr>
    <tr><td>Disponibilité du centre de données</td><td></td><td></td></tr>
  </tbody>
</table>
<p>Pour chaque case « client », nommez l'outil ou la procédure de Transports Durand qui la prend en charge, ou signalez un manque.</p>` },
      { titre: "Chiffrer le scénario IaaS", html: `
<p>Avec un tarif <strong>hypothétique</strong> de 0,10 euro de l'heure par VM et 730 heures par mois, calculez dans le tableur, avec des formules :</p>
<ul>
  <li>le coût mensuel et annuel d'une VM de production allumée en permanence ;</li>
  <li>le coût de deux VM de test allumées en permanence, puis arrêtées hors des heures de travail (11 heures par jour, 20 jours par mois) ;</li>
  <li>l'économie annuelle obtenue.</li>
</ul>
<p>Ajoutez une colonne « postes non chiffrés » listant ce qui reste à demander dans un devis daté : stockage, instantanés, adresse IP publique, trafic sortant, licences, support, sauvegarde. Vérifiez vos formules : une VM permanente doit donner 73 euros par mois.</p>` },
      { titre: "Préparer l'outil PowerShell du helpdesk", html: `
<p>Installez pour votre seul compte le sous-module utile (acceptez l'installation du fournisseur NuGet et du dépôt PSGallery si Windows PowerShell le demande), puis vérifiez la présence des cmdlets :</p>
<pre><code class="lang-powershell">Install-Module Microsoft.Graph.Users -Scope CurrentUser
Get-Command -Module Microsoft.Graph.Users -Name Get-MgUser, Get-MgUserLicenseDetail</code></pre>
<p>Écrivez le script <code>Verif-Compte.ps1</code> (UTF-8 avec BOM) qui reçoit un UPN en paramètre et affiche l'état et les licences du compte, avec des droits en lecture seule :</p>
<pre><code class="lang-powershell">param([Parameter(Mandatory = $true)][string]$Upn)
Connect-MgGraph -Scopes "User.Read.All"
Get-MgUser -UserId $Upn -Property DisplayName, AccountEnabled, OnPremisesSyncEnabled |
  Select-Object DisplayName, AccountEnabled, OnPremisesSyncEnabled
Get-MgUserLicenseDetail -UserId $Upn | Select-Object SkuPartNumber
Disconnect-MgGraph</code></pre>
<p>Sans locataire Microsoft 365, vous ne pourrez pas vous connecter : vérifiez seulement que <code>Get-Help .&#92;Verif-Compte.ps1</code> affiche bien le paramètre <code>Upn</code>. Notez pourquoi le script ne doit pas utiliser les modules MSOnline ou AzureAD.</p>` },
      { titre: "Rédiger la procédure de départ d'un salarié", html: `
<p>Rédigez une procédure d'une page pour le départ d'un salarié comme l.petit, couvrant : vérification de la demande par la direction ; blocage du compte dans l'AD local (compte synchronisé) ; conversion de la boîte aux lettres en boîte partagée ou mise sous rétention avant toute suppression ; transfert du OneDrive au responsable ; retrait de la licence seulement une fois les données préservées ; contrôle de la présence des données dans la sauvegarde externe de Microsoft 365 ; traçabilité dans le ticket. Justifiez chaque étape par le cas réel de l'agence immobilière du cours.</p>` },
      { titre: "Établir la grille de choix d'un fournisseur", html: `
<p>Construisez une grille pour comparer deux fournisseurs IaaS fictifs, l'un soumis au droit américain, l'autre européen : localisation des données, droit applicable, conformité RGPD du contrat, qualification SecNumCloud éventuelle (à vérifier sur la liste de l'ANSSI), coût total, trafic sortant, réversibilité (formats d'export, délai, coût de sortie), support. Pondérez chaque critère selon les besoins de Transports Durand et rédigez une conclusion de cinq lignes, datée, à l'attention de la direction.</p>` }
    ],
    verification: [
      "Chaque service de Transports Durand est classé correctement, et l'entreprise est identifiée comme hybride",
      "La matrice de responsabilités attribue au client comptes, accès et sauvegarde des données dans les deux colonnes, et chaque case client est associée à une procédure ou à un manque signalé",
      "Les calculs donnent 73 euros par mois pour une VM permanente et 22 euros pour une VM arrêtée hors des heures de travail, avec les postes non chiffrés listés",
      "Le script Verif-Compte.ps1 utilise Microsoft Graph avec des droits en lecture et son paramètre Upn est reconnu",
      "La procédure de départ préserve les données avant le retrait de la licence"
    ],
    pourAllerPlusLoin: `
<p>Ouvrez un compte d'essai gratuit chez un fournisseur seulement si vous pouvez définir un plafond de dépense, et créez dès la première minute un budget avec alertes. Déployez-y une petite VM Debian, arrêtez-la d'abord depuis l'invité puis depuis le portail, et comparez l'état affiché. Supprimez ensuite le groupe de ressources entier. Sans compte d'essai, consultez la documentation publique d'un fournisseur sur la différence entre VM arrêtée et VM libérée, et sur la facturation du trafic sortant.</p>`
  }
});

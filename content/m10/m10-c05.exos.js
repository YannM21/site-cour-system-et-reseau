COURSE.registerExos({
  id: "m10-c05",
  exercices: [
    {
      titre: "Ordinateur ou utilisateur, et où lier ?",
      niveau: 1,
      enonce: `
<p>Pour chaque besoin de Transports Durand, indiquez la section de la GPO (configuration ordinateur ou utilisateur), le type de réglage (stratégie ou préférence) et l'UO où lier la GPO, dans l'arborescence du domaine (m10-c04).</p>
<ol>
  <li>Le pare-feu Windows doit être actif sur tous les profils de tous les postes du siège et de l'agence.</li>
  <li>Les comptables doivent retrouver le lecteur <code>S:</code> à chaque ouverture de session, quel que soit le poste.</li>
  <li>Le groupe <code>GG_Informatique</code> doit être administrateur local de tous les postes, sans retirer les autres membres existants.</li>
  <li>La session doit se verrouiller après dix minutes d'inactivité sur tous les postes.</li>
  <li>Le dossier <em>Documents</em> de chaque utilisateur doit être redirigé vers le serveur de fichiers.</li>
  <li>La longueur minimale des mots de passe du domaine doit passer à 14 caractères.</li>
</ol>
<p>Un collègue a placé le mappage des lecteurs dans une GPO liée à <code>OU=Postes,OU=Siege</code> et constate qu'aucun lecteur n'apparaît. Expliquez pourquoi.</p>`,
      correction: `
<table>
  <thead><tr><th>Besoin</th><th>Section</th><th>Type</th><th>Lien</th></tr></thead>
  <tbody>
    <tr><td>1. Pare-feu</td><td>Ordinateur</td><td>Stratégie (Paramètres de sécurité, pare-feu)</td><td><code>OU=Postes,OU=Siege</code> et <code>OU=Postes,OU=Grenoble</code> (GPO-C-Postes-Securite)</td></tr>
    <tr><td>2. Lecteur S:</td><td>Utilisateur</td><td>Préférence (Mappages de lecteurs) avec ciblage sur <code>GG_Comptabilite</code></td><td><code>OU=Siege</code> et <code>OU=Grenoble</code> (GPO-U-Lecteurs-Reseau)</td></tr>
    <tr><td>3. Administrateurs locaux</td><td>Ordinateur</td><td>Préférence Utilisateurs et groupes locaux, action Mettre à jour</td><td>les deux UO <code>Postes</code> (GPO-C-Postes-Admins-Locaux)</td></tr>
    <tr><td>4. Verrouillage</td><td>Ordinateur</td><td>Stratégie (Options de sécurité, limite d'inactivité de l'ordinateur, 600 secondes)</td><td>les deux UO <code>Postes</code></td></tr>
    <tr><td>5. Redirection</td><td>Utilisateur</td><td>Stratégie (Redirection de dossiers)</td><td>UO des utilisateurs (GPO-U-Redirection-Dossiers)</td></tr>
    <tr><td>6. Mots de passe</td><td>Ordinateur (stratégies de comptes)</td><td>Stratégie</td><td><strong>racine du domaine</strong> : Default Domain Policy</td></tr>
  </tbody>
</table>
<p>Pour le point 3, la préférence est retenue car les groupes restreints <strong>remplacent</strong> toute la liste des membres. Pour le point 6, les stratégies de comptes ne s'appliquent aux comptes du domaine que si elles sont définies dans une GPO liée à la racine du domaine.</p>
<p>Le lecteur n'apparaît pas car <strong>une GPO ne s'applique qu'aux objets de son type situés sous l'UO liée</strong> : le mappage est un paramètre utilisateur, et <code>OU=Postes</code> ne contient que des ordinateurs. Il faut lier la GPO aux UO des utilisateurs (ou utiliser le bouclage, réservé à des cas comme le poste partagé).</p>`
    },
    {
      titre: "Prévoir le résultat de plusieurs GPO",
      niveau: 2,
      enonce: `
<p>Le réglage utilisateur « Désactiver l'accès à l'invite de commandes » est configuré dans plusieurs GPO :</p>
<table>
  <thead><tr><th>GPO</th><th>Liée à</th><th>Valeur</th><th>Options</th></tr></thead>
  <tbody>
    <tr><td>GPO-A</td><td>racine du domaine</td><td>Activé (cmd interdit)</td><td>aucune</td></tr>
    <tr><td>GPO-B</td><td><code>OU=Siege</code></td><td>Désactivé (cmd autorisé)</td><td>aucune</td></tr>
    <tr><td>GPO-C</td><td><code>OU=Comptabilite,OU=Siege</code></td><td>Activé</td><td>aucune</td></tr>
    <tr><td>GPO-D</td><td><code>OU=Grenoble</code>, lien de rang 1</td><td>Désactivé</td><td>aucune</td></tr>
    <tr><td>GPO-E</td><td><code>OU=Grenoble</code>, lien de rang 2</td><td>Activé</td><td>aucune</td></tr>
  </tbody>
</table>
<ol>
  <li>Julien Martin (<code>OU=Utilisateurs,OU=Comptabilite,OU=Siege</code>) peut-il ouvrir l'invite de commandes ? Et Lucas Petit (<code>OU=Utilisateurs,OU=Commercial,OU=Siege</code>) ? Et Sandrine Bernard (<code>OU=Utilisateurs,OU=Grenoble</code>) ?</li>
  <li>On coche « Appliqué » sur le lien de GPO-A. Que deviennent les trois résultats ?</li>
  <li>On retire « Appliqué », puis on active « Bloquer l'héritage » sur <code>OU=Commercial</code>. Que devient le résultat de Lucas Petit ?</li>
  <li>Julien ouvre une session sur <code>PC-GRE-004</code>, à Grenoble. Les GPO liées à <code>OU=Grenoble</code> le concernent-elles ?</li>
</ol>`,
      correction: `
<p>Règle : LSDOU, la dernière GPO appliquée gagne ; dans une même UO, le lien de rang 1 est appliqué en dernier.</p>
<ol>
  <li>
    <ul>
      <li><strong>Julien</strong> : A (interdit), puis B (autorisé), puis C (interdit) : C est la plus proche, <strong>cmd interdit</strong>.</li>
      <li><strong>Lucas</strong> : A puis B ; aucune GPO sur Commercial : B gagne, <strong>cmd autorisé</strong>.</li>
      <li><strong>Sandrine</strong> : A, puis E (rang 2, interdit), puis D (rang 1, autorisé) : <strong>cmd autorisé</strong>.</li>
    </ul>
  </li>
  <li>Avec « Appliqué », GPO-A l'emporte sur toutes les GPO plus proches : <strong>cmd interdit pour les trois</strong>. On réserve cette option aux exigences de sécurité sans exception.</li>
  <li>Le blocage sur <code>OU=Commercial</code> arrête les GPO des niveaux supérieurs (A et B) : aucune GPO ne configure le réglage pour Lucas, qui retrouve le comportement par défaut, <strong>cmd autorisé</strong>. Si A était encore « Appliqué », elle traverserait le blocage et l'interdirait.</li>
  <li><strong>Non.</strong> La configuration utilisateur suit le chemin du <strong>compte de l'utilisateur</strong> (Comptabilite, Siege, domaine), et non celui de l'ordinateur. Les GPO liées à <code>OU=Grenoble</code> s'appliqueraient seulement à la configuration ordinateur de <code>PC-GRE-004</code>, ou aux utilisateurs si le poste était en mode bouclage.</li>
</ol>`
    },
    {
      titre: "Diagnostiquer avec gpresult",
      niveau: 2,
      enonce: `
<p>Trois tickets concernent la GPO <code>GPO-U-Lecteurs-Reseau</code>, liée à <code>OU=Siege</code> et <code>OU=Grenoble</code>. Pour chacun, vous relevez un extrait de <code>gpresult /r</code> (exemples représentatifs). Donnez la cause et la correction.</p>
<p><strong>Ticket 1</strong> : un nouveau magasinier n'a aucun lecteur.</p>
<pre class="terminal">PARAMÈTRES UTILISATEURS
    CN=Karim Haddad,CN=Users,DC=ad,DC=durand-transports,DC=example
    Objets Stratégie de groupe appliqués
        Default Domain Policy</pre>
<p><strong>Ticket 2</strong> : depuis hier, plus aucun salarié n'a le lecteur <code>S:</code>, ni les comptables, ni personne. Un collègue a « restreint la GPO aux comptables » en remplaçant, dans le filtrage de sécurité, <em>Utilisateurs authentifiés</em> par <code>GG_Comptabilite</code>.</p>
<pre class="terminal">    Les GPO suivants n'ont pas été appliqués parce qu'ils ont été filtrés
        GPO-U-Lecteurs-Reseau
            Filtrage :  Refusé (sécurité)</pre>
<p><strong>Ticket 3</strong> : sur <code>PC-SIE-030</code>, la GPO <code>GPO-C-Postes-Securite</code> n'apparaît pas dans la partie ordinateur, alors qu'elle s'applique sur les autres postes du siège.</p>
<pre class="terminal">PARAMÈTRES DE L'ORDINATEUR
    CN=PC-SIE-030,CN=Computers,DC=ad,DC=durand-transports,DC=example</pre>`,
      correction: `
<ol>
  <li>La première ligne montre que le compte est dans le <strong>conteneur Users</strong>, sur lequel aucune GPO ne peut être liée : seule la Default Domain Policy (liée au domaine) s'applique. Correction : déplacer le compte dans son UO de service, puis faire fermer et rouvrir la session. Corriger aussi le script ou la procédure de création, qui doit préciser <code>-Path</code> (cas réel du grossiste dans le cours).</li>
  <li>Piège de <strong>MS16-072</strong> (juin 2016) : les GPO utilisateur sont lues dans le contexte de sécurité de l'<strong>ordinateur</strong>. En retirant <em>Utilisateurs authentifiés</em>, qui inclut les ordinateurs, on a empêché tous les postes de lire la GPO : elle ne s'applique plus à personne, comptables compris. Correction : onglet <em>Délégation</em> de la GPO, redonner <em>Lire</em> (sans <em>Appliquer la stratégie de groupe</em>) à <em>Utilisateurs authentifiés</em> ou à <em>Ordinateurs du domaine</em>. Remarque de fond : ici le filtrage était inutile, puisque le lecteur <code>S:</code> est déjà ciblé au niveau de l'élément sur <code>GG_Comptabilite</code> et <code>GG_Direction</code> ; le filtrage de sécurité aurait aussi supprimé <code>P:</code> et <code>T:</code> pour tous les autres.</li>
  <li>Le poste est resté dans le conteneur <strong>Computers</strong> : il a été joint avant le <code>redircmp</code> ou sans <code>-OUPath</code>. Correction : le déplacer dans <code>OU=Postes,OU=Siege</code> (glisser-déposer dans <code>dsa.msc</code> ou <code>Move-ADObject</code>), puis <code>gpupdate /force</code> et, si nécessaire, redémarrage. Pour la partie ordinateur, <code>gpresult /r /scope computer</code> s'exécute dans une console en administrateur.</li>
</ol>
<p>Dans les trois cas, la méthode du cours s'applique : d'abord l'UO réelle de l'objet (première ligne), puis le type de paramètre et le lien, puis le filtrage.</p>`
    },
    {
      titre: "Créer et lier des GPO en PowerShell",
      niveau: 2,
      enonce: `
<p>Vous préparez un script de déploiement documenté pour Transports Durand (module <code>GroupPolicy</code>).</p>
<ol>
  <li>Écrivez les commandes qui créent la GPO <code>GPO-C-PowerShell-Execution</code> (stratégie d'exécution <code>RemoteSigned</code> pour Windows PowerShell), désactivent sa section utilisateur et la lient aux deux UO <code>Postes</code>.</li>
  <li>Sur <code>OU=Postes,OU=Siege</code>, la GPO doit passer avant <code>GPO-C-Postes-Securite</code> dans l'ordre des liens. Quelle cmdlet utilisez-vous, et quel rang doit-elle avoir pour gagner en cas de conflit ?</li>
  <li>Un collègue veut régler par le même script le verrouillage de session après 600 secondes et le pare-feu. Pourquoi est-ce une mauvaise idée avec ce module, et que faites-vous ?</li>
  <li>Sur un poste, quelle commande permet de vérifier l'effet de la GPO sur la stratégie d'exécution, et quelle étendue doit apparaître ?</li>
  <li>Écrivez la sauvegarde datée de toutes les GPO et la production du rapport HTML de la nouvelle GPO.</li>
</ol>`,
      correction: `
<ol>
  <li>
<pre><code class="lang-powershell">$gpo = New-GPO -Name 'GPO-C-PowerShell-Execution' -Comment "Stratégie d'exécution RemoteSigned, ticket 4150"
Set-GPRegistryValue -Name $gpo.DisplayName -Key 'HKLM&#92;Software&#92;Policies&#92;Microsoft&#92;Windows&#92;PowerShell' -ValueName 'EnableScripts' -Type DWord -Value 1
Set-GPRegistryValue -Name $gpo.DisplayName -Key 'HKLM&#92;Software&#92;Policies&#92;Microsoft&#92;Windows&#92;PowerShell' -ValueName 'ExecutionPolicy' -Type String -Value 'RemoteSigned'
$gpo.GpoStatus = 'UserSettingsDisabled'
New-GPLink -Name $gpo.DisplayName -Target 'OU=Postes,OU=Siege,DC=ad,DC=durand-transports,DC=example' -LinkEnabled Yes
New-GPLink -Name $gpo.DisplayName -Target 'OU=Postes,OU=Grenoble,DC=ad,DC=durand-transports,DC=example' -LinkEnabled Yes</code></pre>
  Le préfixe <code>GPO-C-</code> annonce une GPO ordinateur ; désactiver la section inutilisée accélère le traitement. Ce réglage concerne Windows PowerShell 5.1 ; PowerShell 7 a ses propres clés et ses propres modèles ADMX.</li>
  <li><code>Set-GPLink -Name 'GPO-C-PowerShell-Execution' -Target 'OU=Postes,OU=Siege,DC=ad,DC=durand-transports,DC=example' -Order 1</code>. Le lien de <strong>rang 1</strong> est appliqué en dernier et gagne en cas de conflit. Vérification : <code>Get-GPInheritance -Target 'OU=Postes,OU=Siege,DC=ad,DC=durand-transports,DC=example'</code>.</li>
  <li>Le module <code>GroupPolicy</code> ne sait modifier que les paramètres fondés sur le registre (modèles d'administration et préférences de registre). Le verrouillage (<em>Options de sécurité</em>) et le pare-feu (<em>Paramètres de sécurité</em>) n'en font pas partie : on les configure dans l'éditeur de la GPMC, dans <code>GPO-C-Postes-Securite</code>, et l'on documente la GPO avec <code>Get-GPOReport</code>.</li>
  <li><code>Get-ExecutionPolicy -List</code> dans Windows PowerShell, après <code>gpupdate /force</code> : l'étendue <strong>MachinePolicy</strong> doit afficher <code>RemoteSigned</code>. Une stratégie définie par GPO l'emporte sur les étendues locales, et l'utilisateur ne peut pas la modifier avec <code>Set-ExecutionPolicy</code> (vu en m04-c03).</li>
  <li>
<pre><code class="lang-powershell">$dossier = "D:&#92;Sauvegardes&#92;GPO&#92;$(Get-Date -Format 'yyyy-MM-dd')"
New-Item -ItemType Directory -Path $dossier -Force | Out-Null
Backup-GPO -All -Path $dossier
Get-GPOReport -Name 'GPO-C-PowerShell-Execution' -ReportType Html -Path 'D:&#92;Docs&#92;GPO-C-PowerShell-Execution.html'</code></pre>
  Rappel : <code>Restore-GPO</code> restaure réglages, droits et filtrage, mais pas les liens ; le rapport HTML, qui les liste, complète la documentation.</li>
</ol>`
    },
    {
      titre: "Concevoir les GPO du poste partagé et du déploiement",
      niveau: 3,
      enonce: `
<p>Le poste <code>PC-SIE-012</code> est un poste partagé du siège, rangé dans <code>OU=Postes,OU=Siege</code> avec les autres postes. Tout utilisateur qui s'y connecte doit recevoir une configuration de poste partagé : pas de redirection de ses <em>Documents</em> (les ouvertures de session y seraient lentes et les fichiers éparpillés), l'imprimante de l'accueil, le lecteur <code>P:</code> commun. Les autres postes ne doivent pas être concernés.</p>
<ol>
  <li>Proposez la configuration de la GPO <code>GPO-U-Poste-Partage</code> : section où se règle le bouclage, mode choisi (Fusionner ou Remplacer) et justification, lien, et ciblage pour qu'elle ne touche que ce poste.</li>
  <li>Un administrateur propose plutôt de créer une UO dédiée au poste partagé. Comparez les deux approches.</li>
  <li>Pour les administrateurs locaux, comparez groupes restreints et préférence « Utilisateurs et groupes locaux » ; laquelle retenez-vous et pourquoi ?</li>
  <li>On veut une GPO qui ne vise que les postes de travail sous Windows 11, jamais les serveurs. Écrivez le filtre WMI et expliquez chaque condition. Pourquoi l'éviter quand on peut faire autrement ?</li>
  <li>Décrivez la procédure de mise en production d'une nouvelle GPO de durcissement, en tirant les leçons du cas réel du pare-feu activé un vendredi à 17 heures.</li>
</ol>`,
      correction: `
<ol>
  <li>Le bouclage se règle dans la <strong>configuration ordinateur</strong> : <em>Modèles d'administration</em>, <em>Système</em>, <em>Stratégie de groupe</em>, <em>Configurer le mode de traitement par bouclage de la stratégie de groupe utilisateur</em>. Mode <strong>Remplacer</strong> : seuls les paramètres utilisateur des GPO liées à l'UO de l'ordinateur s'appliquent, donc la redirection de dossiers liée aux UO des utilisateurs disparaît, ce qui est le but. En mode <strong>Fusionner</strong>, les paramètres de l'utilisateur seraient conservés et la redirection s'appliquerait encore, sauf réglage contraire dans la GPO du poste. La GPO contient aussi, en configuration utilisateur, l'imprimante de l'accueil et le lecteur <code>P:</code> (préférences). Elle est liée à <code>OU=Postes,OU=Siege</code> et <strong>filtrée</strong> sur le seul compte d'ordinateur <code>PC-SIE-012</code> (filtrage de sécurité : retirer l'application à <em>Utilisateurs authentifiés</em>, laisser <em>Lire</em> pour respecter MS16-072, donner <em>Lire</em> et <em>Appliquer</em> à <code>PC-SIE-012</code>). Les postes du siège ne sont pas concernés.</li>
  <li>Une UO dédiée (par exemple <code>OU=Postes-Partages</code> sous <code>Siege</code>) rend la configuration lisible sans filtrage : la GPO y est liée simplement, et le prochain poste partagé y est déplacé. C'est l'approche à privilégier dès qu'il y a plusieurs postes partagés ; l'UO se justifie, car elle sert à lier des GPO. Avec un seul poste, le filtrage évite de créer une UO, mais il est moins visible et plus fragile (un collègue qui modifie le filtrage peut casser la GPO). Dans les deux cas, documenter.</li>
  <li>Les <strong>groupes restreints</strong> remplacent intégralement la liste des membres du groupe <em>Administrateurs</em> : tout ajout manuel, y compris légitime, est retiré à chaque actualisation ; efficace mais brutal. La préférence <strong>Utilisateurs et groupes locaux</strong>, action <em>Mettre à jour</em> sur <em>Administrateurs (intégré)</em>, ajoute <code>DURAND&#92;GG_Informatique</code> sans toucher au reste et peut retirer des membres précis : plus souple, c'est celle que retient Transports Durand.</li>
  <li>
<pre><code class="lang-text">SELECT * FROM Win32_OperatingSystem WHERE Version LIKE "10.0.2%" AND ProductType = "1"</code></pre>
  Windows 11 conserve la version 10.0 avec un numéro de build supérieur ou égal à 22000, d'où <code>10.0.2%</code> ; <code>ProductType = "1"</code> désigne un poste de travail (2 contrôleur de domaine, 3 serveur membre). Les filtres WMI ralentissent le traitement : on les évite quand une bonne organisation des UO (serveurs dans <code>OU=Serveurs</code>, postes dans les UO <code>Postes</code>) ou le ciblage au niveau de l'élément suffit.</li>
  <li>Procédure :
    <ul>
      <li><strong>sauvegarder</strong> les GPO existantes (<code>Backup-GPO -All</code>) ;</li>
      <li>créer la GPO, la nommer selon la convention, désactiver la section inutilisée ;</li>
      <li>la lier d'abord à une <strong>UO de test</strong> contenant deux postes pilotes, jamais à la racine du domaine si elle ne concerne que les postes ;</li>
      <li>vérifier sur les pilotes avec <code>gpupdate /force</code>, <code>gpresult /h</code> et le journal <em>GroupPolicy</em>, <em>Opérationnel</em> ; vérifier qu'aucun accès d'administration (bureau à distance, WinRM) n'est coupé ;</li>
      <li>étendre ensuite aux UO <code>Postes</code>, en début de semaine et de journée, en gardant à l'esprit que l'application se fait en 90 minutes plus un décalage aléatoire de 0 à 30 minutes ;</li>
      <li>documenter (rapport <code>Get-GPOReport</code>, liens, ticket).</li>
    </ul>
  </li>
</ol>`
    }
  ],
  quiz: {
    seuil: 70,
    questions: [
      { q: "Où sont stockées les deux parties d'une GPO ?", choix: ["Le GPC dans le registre de chaque poste, le GPT dans l'annuaire", "Le GPC dans l'annuaire, le GPT dans un dossier de SYSVOL", "Les deux dans la base ntds.dit", "Le GPC dans SYSVOL, le GPT sur le serveur de fichiers"], bonne: 1, explication: "Le conteneur (GPC) est un objet de CN=Policies,CN=System, répliqué par l'annuaire ; le modèle (GPT) est un dossier de SYSVOL contenant Registry.pol, scripts et XML des préférences, répliqué par DFSR. Les deux portent le même GUID." },
      { q: "Une GPO liée à OU=Postes,OU=Siege ne contient que des paramètres utilisateur. À qui s'applique-t-elle, sans bouclage ?", choix: ["À tous les utilisateurs qui ouvrent une session sur ces postes, quelle que soit l'UO de leur compte", "Aux utilisateurs du siège seulement", "À personne, car l'UO ne contient aucun compte d'utilisateur", "Aux administrateurs locaux des postes"], bonne: 2, explication: "Une GPO ne s'applique qu'aux objets de son type situés sous l'UO liée. Les paramètres utilisateur suivent le chemin du compte de l'utilisateur ; sans bouclage, une UO d'ordinateurs ne leur fait rien appliquer." },
      { q: "À quelle fréquence un poste membre réapplique-t-il les stratégies en arrière-plan ?", choix: ["Toutes les 90 minutes, avec un décalage aléatoire de 0 à 30 minutes", "Toutes les 5 minutes", "Uniquement au démarrage de l'ordinateur et à l'ouverture de session, jamais ensuite", "Une fois par jour, à minuit"], bonne: 0, explication: "Les membres actualisent toutes les 90 minutes plus un décalage aléatoire pour étaler la charge sur les contrôleurs ; les contrôleurs de domaine le font toutes les 5 minutes. Certains réglages n'attendent que le démarrage ou l'ouverture de session." },
      { q: "Quelle différence entre une stratégie et une préférence de stratégie de groupe est exacte ?", choix: ["Les préférences ne fonctionnent que sur les serveurs", "Les stratégies ne peuvent concerner que la configuration ordinateur, jamais la configuration utilisateur", "Les préférences s'effacent toujours quand la GPO ne s'applique plus", "La préférence écrit la valeur sans la griser et ne disparaît pas d'elle-même, sauf option contraire"], bonne: 3, explication: "Une stratégie écrit dans les branches Policies, grise l'option et disparaît proprement ; une préférence se comporte comme un réglage de l'utilisateur, modifiable jusqu'à la prochaine actualisation, et reste en place sauf si « Supprimer cet élément lorsqu'il n'est plus appliqué » est coché." },
      { q: "Pourquoi crée-t-on un magasin central dans SYSVOL ?", choix: ["Pour que tous les administrateurs utilisent les mêmes fichiers ADMX, quelle que soit leur machine", "Pour sauvegarder automatiquement les GPO", "Pour accélérer l'application des GPO en évitant aux postes de lire SYSVOL à chaque actualisation", "Pour stocker les scripts d'ouverture de session"], bonne: 0, explication: "Sans magasin central, l'éditeur utilise les ADMX de la machine locale, et deux administrateurs sur des versions différentes ne voient pas les mêmes réglages. Le dossier PolicyDefinitions de SYSVOL est répliqué sur tous les contrôleurs." },
      { q: "Dans quel ordre les GPO sont-elles appliquées ?", choix: ["UO, domaine, site, locale", "Locale, domaine, site, UO", "Locale, site, domaine, UO de la plus haute à la plus basse", "Site, locale, UO, domaine"], bonne: 2, explication: "LSDOU : locale, site, domaine, puis UO de la plus haute à la plus basse. En cas de conflit, la dernière appliquée l'emporte, donc la GPO liée à l'UO la plus proche de l'objet." },
      { q: "Deux GPO sont liées à la même UO et configurent le même réglage différemment. Laquelle gagne ?", choix: ["Celle qui a été créée en premier", "Celle dont le lien a le rang 1", "Celle dont le nom vient en premier dans l'ordre alphabétique", "Aucune : le réglage n'est pas appliqué"], bonne: 1, explication: "Dans une UO, l'ordre des liens décide : le lien de rang 1 est appliqué en dernier et gagne. On le modifie dans la console ou avec Set-GPLink -Order." },
      { q: "Une GPO de sécurité liée au domaine doit s'imposer, même à une UO qui bloque l'héritage. Quelle option utilisez-vous ?", choix: ["Bloquer l'héritage sur le domaine", "Le rang 1 du lien", "Un filtre WMI qui vérifie que l'UO cible n'a pas bloqué l'héritage", "L'option Appliqué sur le lien de la GPO"], bonne: 3, explication: "Une GPO marquée Appliqué traverse les blocages d'héritage et l'emporte sur les GPO plus proches de l'objet. On réserve cette option aux exigences de sécurité qui ne souffrent aucune exception." },
      { q: "Un administrateur règle la longueur minimale des mots de passe dans une GPO liée à OU=Siege. Que se passe-t-il pour les comptes du domaine ?", choix: ["Rien : les stratégies de comptes du domaine ne sont prises en compte que dans une GPO liée à la racine du domaine", "Les utilisateurs du siège doivent avoir 14 caractères", "Tout le domaine applique la nouvelle valeur", "Les postes du siège refusent les mots de passe courts à l'ouverture de session, mais les comptes de Grenoble ne sont pas concernés"], bonne: 0, explication: "Les stratégies de mots de passe, de verrouillage et Kerberos des comptes du domaine se définissent dans une GPO liée au domaine, en pratique la Default Domain Policy. Les politiques différentes selon les populations relèvent des stratégies affinées (m13-c05)." },
      { q: "Vous remplacez Utilisateurs authentifiés par GG_Comptabilite dans le filtrage de sécurité d'une GPO utilisateur. Elle ne s'applique plus à personne. Pourquoi ?", choix: ["GG_Comptabilite est un groupe global et non domaine local", "Depuis MS16-072, l'ordinateur doit pouvoir lire la GPO, et il n'en a plus le droit", "Le filtrage de sécurité ne fonctionne qu'avec des comptes d'ordinateur", "La GPO doit être liée à l'UO Groupes"], bonne: 1, explication: "Les GPO utilisateur sont lues dans le contexte de sécurité de l'ordinateur. Il faut redonner Lire (sans Appliquer) à Utilisateurs authentifiés ou Ordinateurs du domaine dans l'onglet Délégation." },
      { q: "Sur le poste partagé PC-SIE-012, on veut que seuls les paramètres utilisateur des GPO liées à l'UO du poste s'appliquent, quelle que soit l'UO de l'utilisateur. Quel réglage choisissez-vous ?", choix: ["Bloquer l'héritage sur l'UO des utilisateurs", "Le bouclage en mode Fusionner", "Le bouclage en mode Remplacer", "Un filtre WMI sur le nom du poste"], bonne: 2, explication: "Le bouclage, réglé en configuration ordinateur, applique les paramètres utilisateur des GPO liées à l'UO de l'ordinateur. En mode Remplacer, seuls ceux-là s'appliquent ; en mode Fusionner, ils s'ajoutent à ceux de l'utilisateur et l'emportent en cas de conflit." },
      { q: "Un utilisateur voit le lecteur S: mappé par GPO mais obtient « Accès refusé » en l'ouvrant. Qu'en déduisez-vous ?", choix: ["La GPO est mal liée", "Le lecteur doit être recréé avec l'action Remplacer pour que les autorisations du partage soient appliquées", "Le ciblage au niveau de l'élément est défectueux", "Le lecteur ne donne aucun droit : il manque l'appartenance aux groupes du dossier"], bonne: 3, explication: "Un mappage de lecteur n'accorde aucun droit. Les droits restent portés par les groupes DL_ du dossier selon AGDLP ; il faut vérifier l'appartenance de l'utilisateur aux groupes globaux correspondants." },
      { q: "Un utilisateur se plaint qu'une GPO attendue ne s'applique pas. Quelle est la première chose à lire dans gpresult /r ?", choix: ["La liste des GPO appliquées, pour vérifier que la GPO attendue y figure", "Le seuil de liaison lente", "La première ligne, qui donne l'UO réelle de l'objet", "Le type de domaine"], bonne: 2, explication: "Un compte resté dans Users ou un poste resté dans Computers ne reçoit aucune GPO liée aux UO. La première ligne de gpresult le révèle immédiatement ; on regarde ensuite les GPO appliquées et filtrées." },
      { q: "Après une erreur de manipulation, vous restaurez GPO-U-Lecteurs-Reseau avec Restore-GPO. Que devez-vous vérifier ensuite ?", choix: ["Les liens de la GPO vers les UO, que Restore-GPO ne restaure pas", "Le filtrage de sécurité et la délégation, que Restore-GPO ne sait pas restaurer", "Le GUID, qui change à chaque restauration", "Les fichiers ADMX du magasin central"], bonne: 0, explication: "Restore-GPO restaure les réglages, les droits et le filtrage, mais pas les liens vers les UO : on les retrouve dans la documentation ou dans le rapport de la GPO. Les GPO ne sont pas protégées par la corbeille Active Directory." }
    ]
  },
  tp: {
    titre: "Déployer et diagnostiquer les stratégies de groupe de Transports Durand",
    duree: "3 h",
    objectif: "Créer le magasin central, déployer les GPO de sécurité, d'administrateurs locaux et de stratégie d'exécution, observer l'ordre LSDOU et l'option Appliqué, reproduire le piège du filtrage de sécurité, préparer les lecteurs réseau, puis diagnostiquer et sauvegarder les GPO.",
    materiel: [
      "SRV-DC01, SRV-DC02, SRV-FIC01 et PC-SIE-012 des TP précédents (domaine opérationnel, UO, comptes et groupes de m10-c04)",
      "Comptes de test j.martin (Comptabilité) et l.petit (Commercial), t.roux membre de GG_Informatique",
      "Console GPMC (gpmc.msc) sur SRV-DC01"
    ],
    etapes: [
      { titre: "Créer le magasin central", html: `
<p>Sur <code>SRV-DC01</code>, copiez les modèles ADMX locaux vers SYSVOL. En production, on copie ceux d'un poste Windows 11 à jour ; dans le laboratoire, <code>SRV-DC01</code> partage la même base (build 26100) que Windows 11 24H2.</p>
<pre><code class="lang-powershell">$central = '&#92;&#92;ad.durand-transports.example&#92;SYSVOL&#92;ad.durand-transports.example&#92;Policies&#92;PolicyDefinitions'
Copy-Item -Path 'C:&#92;Windows&#92;PolicyDefinitions' -Destination $central -Recurse
(Get-ChildItem -Path $central -Filter *.admx).Count
Test-Path -Path "$central&#92;fr-FR"</code></pre>
<p>Ouvrez <code>gpmc.msc</code>, modifiez n'importe quelle GPO et vérifiez que le nœud <em>Modèles d'administration</em> indique désormais qu'ils sont récupérés depuis le magasin central.</p>` },
      { titre: "Déployer la stratégie d'exécution PowerShell", html: `
<p>Toujours sur <code>SRV-DC01</code>, exécutez le script de la section 5 du cours (création de <code>GPO-C-PowerShell-Execution</code>, deux valeurs de registre, section utilisateur désactivée, liens vers les deux UO <code>Postes</code>). Contrôlez :</p>
<pre><code class="lang-powershell">Get-GPO -Name 'GPO-C-PowerShell-Execution' | Select-Object DisplayName, GpoStatus
Get-GPInheritance -Target 'OU=Postes,OU=Siege,DC=ad,DC=durand-transports,DC=example'</code></pre>
<p>Sur <code>PC-SIE-012</code>, dans Windows PowerShell : <code>gpupdate /force</code> puis <code>Get-ExecutionPolicy -List</code>. L'étendue <code>MachinePolicy</code> doit afficher <code>RemoteSigned</code>.</p>` },
      { titre: "Créer la GPO de sécurité des postes dans l'éditeur", html: `
<p>Dans la GPMC, créez <code>GPO-C-Postes-Securite</code> dans <em>Objets de stratégie de groupe</em>, puis modifiez-la :</p>
<ul>
  <li><em>Configuration ordinateur</em>, <em>Stratégies</em>, <em>Paramètres Windows</em>, <em>Paramètres de sécurité</em>, <em>Stratégies locales</em>, <em>Options de sécurité</em> : <em>Ouverture de session interactive : limite d'inactivité de l'ordinateur</em> à <strong>600</strong> secondes ;</li>
  <li><em>Pare-feu Windows Defender avec fonctions avancées de sécurité</em> : propriétés, état du pare-feu <strong>Actif</strong> pour les profils Domaine, Privé et Public.</li>
</ul>
<p>Dans l'onglet <em>Détails</em>, passez l'<em>État GPO</em> à « Paramètres de configuration utilisateur désactivés ». Liez la GPO à <code>OU=Postes,OU=Siege</code> et à <code>OU=Postes,OU=Grenoble</code>. Sur <code>PC-SIE-012</code>, <code>gpupdate /force</code> puis, dans une console en administrateur, <code>gpresult /r /scope computer</code> : la GPO doit figurer parmi les objets appliqués. Laissez la session inactive dix minutes pour constater le verrouillage.</p>` },
      { titre: "Rendre GG_Informatique administrateur des postes", html: `
<p>Créez <code>GPO-C-Postes-Admins-Locaux</code>, liée aux deux UO <code>Postes</code>. Dans <em>Configuration ordinateur</em>, <em>Préférences</em>, <em>Paramètres du Panneau de configuration</em>, <em>Utilisateurs et groupes locaux</em>, ajoutez un groupe local : action <strong>Mettre à jour</strong>, groupe <em>Administrateurs (intégré)</em>, membre <code>DURAND&#92;GG_Informatique</code> à ajouter. Sur <code>PC-SIE-012</code>, après <code>gpupdate /force</code> :</p>
<pre><code class="lang-powershell">Get-LocalGroupMember -Group 'Administrateurs'</code></pre>
<p>Le groupe <code>DURAND&#92;GG_Informatique</code> doit apparaître, à côté des membres existants, qui n'ont pas été retirés. Ouvrez une session avec <code>DURAND&#92;t.roux</code> et vérifiez qu'une console « Exécuter en tant qu'administrateur » s'ouvre sans demander d'autre compte.</p>` },
      { titre: "Observer LSDOU et l'option Appliqué", html: `
<p>Créez deux GPO de test utilisateur et liez-les :</p>
<ul>
  <li><code>GPO-U-Test-Siege</code>, liée à <code>OU=Siege</code> : <em>Configuration utilisateur</em>, <em>Stratégies</em>, <em>Modèles d'administration</em>, <em>Système</em>, <em>Désactiver l'accès à l'invite de commandes</em> sur <strong>Activé</strong> ;</li>
  <li><code>GPO-U-Test-Compta</code>, liée à <code>OU=Comptabilite,OU=Siege</code> : même réglage sur <strong>Désactivé</strong>.</li>
</ul>
<p>Sur <code>PC-SIE-012</code>, ouvrez successivement une session avec <code>l.petit</code> puis avec <code>j.martin</code>, lancez <code>gpupdate /force</code> puis <code>cmd</code>, et notez qui peut l'ouvrir. Expliquez le résultat par LSDOU. Cochez ensuite <strong>Appliqué</strong> sur le lien de <code>GPO-U-Test-Siege</code>, refaites le test avec <code>j.martin</code> et expliquez. Enfin, avec <code>Get-GPInheritance -Target 'OU=Comptabilite,OU=Siege,DC=ad,DC=durand-transports,DC=example'</code>, observez la liste des GPO héritées dans leur ordre.</p>` },
      { titre: "Reproduire et corriger le piège du filtrage de sécurité", html: `
<p>Retirez l'option Appliqué. Dans l'onglet <em>Étendue</em> de <code>GPO-U-Test-Siege</code>, retirez <em>Utilisateurs authentifiés</em> du filtrage de sécurité et ajoutez <code>GG_Commercial</code> ; lisez l'avertissement de la console. Avec <code>l.petit</code> sur <code>PC-SIE-012</code> : <code>gpupdate /force</code>, <code>gpresult /r</code>, puis <code>cmd</code>. La GPO ne s'applique plus, alors que <code>l.petit</code> est bien membre de <code>GG_Commercial</code> : relevez la raison affichée dans la section des GPO filtrées.</p>
<p>Corrigez : onglet <em>Délégation</em>, <em>Ajouter</em>, <em>Ordinateurs du domaine</em> avec le droit <em>Lire</em>. Refaites le test : la GPO s'applique de nouveau à <code>l.petit</code>, et à lui seul parmi les comptes de test.</p>` },
      { titre: "Préparer la GPO des lecteurs réseau", html: `
<p>Créez <code>GPO-U-Lecteurs-Reseau</code>, liée à <code>OU=Siege</code> et <code>OU=Grenoble</code>, section ordinateur désactivée. Dans <em>Configuration utilisateur</em>, <em>Préférences</em>, <em>Paramètres Windows</em>, <em>Mappages de lecteurs</em>, créez les trois éléments du cours, action <strong>Mettre à jour</strong> :</p>
<ul>
  <li><code>P:</code> vers <code>&#92;&#92;ad.durand-transports.example&#92;Partages&#92;Commun</code>, sans ciblage ;</li>
  <li><code>S:</code> vers <code>&#92;&#92;ad.durand-transports.example&#92;Partages&#92;Compta</code>, onglet <em>Commun</em>, <em>Ciblage au niveau de l'élément</em> : groupe de sécurité <code>GG_Comptabilite</code> <strong>OU</strong> <code>GG_Direction</code> ;</li>
  <li><code>T:</code> vers <code>&#92;&#92;ad.durand-transports.example&#92;Partages&#92;Exploitation</code>, ciblé sur <code>GG_Exploitation</code>.</li>
</ul>
<p>L'espace de noms DFS n'existe pas encore : les lecteurs ne pourront se connecter qu'après le TP de m10-c06, où vous vérifierez leur fonctionnement. Ouvrez dès maintenant une session avec <code>j.martin</code> et lancez <code>gpresult /r</code> : la GPO doit figurer parmi les objets appliqués.</p>` },
      { titre: "Diagnostiquer, sauvegarder et restaurer", html: `
<p>Sur <code>PC-SIE-012</code>, avec <code>j.martin</code>, produisez le rapport complet et consultez le journal :</p>
<pre><code class="lang-cmd">gpresult /h %USERPROFILE%&#92;Desktop&#92;rapport-gpo.html</code></pre>
<p>Ouvrez le rapport et repérez, pour le réglage de l'invite de commandes, la GPO gagnante. Dans l'Observateur d'événements, <em>Journaux des applications et des services</em>, <em>Microsoft</em>, <em>Windows</em>, <em>GroupPolicy</em>, <em>Opérationnel</em>, relevez la durée du dernier traitement.</p>
<p>Sur <code>SRV-DC01</code>, sauvegardez toutes les GPO, modifiez volontairement <code>GPO-U-Test-Compta</code> (passez le réglage à <em>Activé</em>), puis restaurez-la :</p>
<pre><code class="lang-powershell">$dossier = "C:&#92;Sauvegardes&#92;GPO&#92;$(Get-Date -Format 'yyyy-MM-dd')"
New-Item -ItemType Directory -Path $dossier -Force | Out-Null
Backup-GPO -All -Path $dossier
Restore-GPO -Name 'GPO-U-Test-Compta' -Path $dossier
Get-GPOReport -Name 'GPO-U-Test-Compta' -ReportType Html -Path "$dossier&#92;GPO-U-Test-Compta.html"</code></pre>
<p>Vérifiez dans le rapport que le réglage est revenu à <em>Désactivé</em>. Supprimez enfin les deux GPO de test (<code>Remove-GPO -Name 'GPO-U-Test-Siege'</code>, puis <code>GPO-U-Test-Compta</code>) ; le dossier <code>C:&#92;Sauvegardes</code> du laboratoire tient lieu du volume de sauvegarde <code>D:</code> du cours.</p>` }
    ],
    verification: [
      "Le dossier PolicyDefinitions existe dans SYSVOL et l'éditeur de GPO l'utilise",
      "Get-ExecutionPolicy -List sur PC-SIE-012 affiche RemoteSigned pour MachinePolicy",
      "GPO-C-Postes-Securite et GPO-C-Postes-Admins-Locaux figurent dans gpresult /r /scope computer, et GG_Informatique est membre du groupe local Administrateurs",
      "Le comportement de cmd pour j.martin et l.petit est expliqué par LSDOU, puis par l'option Appliqué",
      "Le piège MS16-072 a été reproduit (raison de filtrage relevée) puis corrigé par le droit Lire des Ordinateurs du domaine",
      "Une sauvegarde datée des GPO existe et la restauration de GPO-U-Test-Compta a rétabli son réglage"
    ],
    pourAllerPlusLoin: `
<p>Créez une UO de test sous <code>OU=Siege</code>, bloquez-y l'héritage, déplacez-y temporairement <code>PC-SIE-012</code> et constatez avec <code>gpresult /r /scope computer</code> les GPO qui disparaissent. Utilisez ensuite l'assistant <em>Modélisation de stratégie de groupe</em> de la GPMC pour prévoir, sans déplacer réellement le compte, le résultat de <code>j.martin</code> s'il était rangé dans <code>OU=Utilisateurs,OU=Grenoble</code>. Remettez enfin le poste dans <code>OU=Postes,OU=Siege</code> et mettez en place <code>GPO-U-Poste-Partage</code> (bouclage en mode Remplacer, filtrée sur <code>PC-SIE-012</code>) selon l'exercice 5.</p>`
  }
});

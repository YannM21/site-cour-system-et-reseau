COURSE.registerExos({
  id: "m02-c02",
  exercices: [
    {
      titre: "Lire les listes de contrôle d'accès affichées par icacls",
      niveau: 1,
      enonce: `
<p>Sur le serveur <code>SRV-FIC01</code>, vous affichez les droits du dossier de l'Exploitation et de l'un de ses sous-dossiers :</p>
<pre class="terminal">C:&#92;&gt; icacls D:&#92;Donnees&#92;Exploitation
D:&#92;Donnees&#92;Exploitation DURAND&#92;GG_Exploitation:(OI)(CI)(M)
                        DURAND&#92;GG_Direction:(OI)(CI)(RX)
                        CREATEUR PROPRIETAIRE:(OI)(CI)(IO)(F)
                        AUTORITE NT&#92;Système:(OI)(CI)(F)
                        BUILTIN&#92;Administrateurs:(OI)(CI)(F)

1 fichiers correctement traités ; échec du traitement de 0 fichiers

C:&#92;&gt; icacls D:&#92;Donnees&#92;Exploitation&#92;Plannings
D:&#92;Donnees&#92;Exploitation&#92;Plannings DURAND&#92;GG_Commercial:(OI)(CI)(R)
                                  DURAND&#92;GG_Exploitation:(I)(OI)(CI)(M)
                                  DURAND&#92;GG_Direction:(I)(OI)(CI)(RX)
                                  CREATEUR PROPRIETAIRE:(I)(OI)(CI)(IO)(F)
                                  AUTORITE NT&#92;Système:(I)(OI)(CI)(F)
                                  BUILTIN&#92;Administrateurs:(I)(OI)(CI)(F)

1 fichiers correctement traités ; échec du traitement de 0 fichiers</pre>
<ol>
  <li>L'héritage est-il actif sur <code>D:&#92;Donnees&#92;Exploitation</code> ? Justifiez à partir de la sortie.</li>
  <li>Sur <code>Plannings</code>, quelles entrées sont explicites et lesquelles sont héritées ?</li>
  <li>Que peut faire un membre de <code>GG_Exploitation</code> sur un fichier de <code>Plannings</code> ? Peut-il en modifier les autorisations ?</li>
  <li>Que peut faire un membre de <code>GG_Commercial</code> dans <code>Plannings</code> ? Et à la racine de <code>Exploitation</code> ?</li>
  <li>L'entrée <code>CREATEUR PROPRIETAIRE:(OI)(CI)(IO)(F)</code> donne-t-elle des droits sur le dossier <code>Exploitation</code> lui-même ? Que signifie-t-elle ?</li>
</ol>`,
      correction: `
<ol>
  <li><strong>Non</strong> : aucune entrée de <code>Exploitation</code> ne porte l'indicateur <code>(I)</code>. Toutes sont explicites ; l'héritage a été désactivé en convertissant les entrées héritées (on retrouve Système et Administrateurs, qui venaient du parent).</li>
  <li>Une seule entrée <strong>explicite</strong> : <code>GG_Commercial:(OI)(CI)(R)</code>, ajoutée sur ce sous-dossier. Toutes les autres portent <code>(I)</code> : elles sont <strong>héritées</strong> de <code>Exploitation</code>. Notez que icacls affiche d'abord les entrées explicites, puis les entrées héritées.</li>
  <li><code>(M)</code> = <strong>Modification</strong>, propagée aux fichiers <code>(OI)</code> et aux sous-dossiers <code>(CI)</code> : lire, écrire, créer et <strong>supprimer</strong>. Il ne peut pas modifier les autorisations ni prendre possession, droits réservés au <strong>Contrôle total</strong> <code>(F)</code>, sauf sur les fichiers dont il est propriétaire (le propriétaire peut toujours modifier les autorisations de son objet).</li>
  <li>Dans <code>Plannings</code> : <strong>Lecture</strong> <code>(R)</code> des fichiers et des sous-dossiers, sans exécution ni modification. À la racine d'<code>Exploitation</code>, <code>GG_Commercial</code> n'apparaît dans aucune entrée : c'est le <strong>refus implicite</strong>, aucun accès.</li>
  <li>Non : <code>(IO)</code> (<em>inherit only</em>) signifie que l'entrée ne s'applique pas à l'objet qui la porte, seulement à ses descendants. <code>CREATEUR PROPRIETAIRE</code> est une identité spéciale remplacée, sur chaque fichier ou sous-dossier créé, par le compte qui l'a créé : le créateur d'un fichier reçoit le Contrôle total sur ce fichier.</li>
</ol>
<p><strong>Erreurs fréquentes</strong> : lire <code>(M)</code> comme « lecture seule » ; croire qu'une entrée absente signifie « hérité par défaut » ; oublier que <code>(OI)</code> concerne les fichiers et <code>(CI)</code> les sous-dossiers.</p>`
    },
    {
      titre: "Créer les comptes et les groupes locaux d'un poste",
      niveau: 1,
      enonce: `
<p>Le poste <code>PC-SIE-012</code>, hors domaine pour l'instant, doit être préparé. Écrivez pour chaque tâche la commande de l'invite de commandes (<code>net</code>) <strong>et</strong> l'équivalent PowerShell, en console élevée :</p>
<ol>
  <li>Lister les comptes locaux et leur état (activé ou non).</li>
  <li>Créer le compte standard <code>j.martin</code>, nom complet « Julien Martin », sans que le mot de passe n'apparaisse à l'écran ni dans l'historique.</li>
  <li>Ajouter le compte local <code>adm.dupont</code> au groupe Administrateurs, d'une manière qui fonctionne que Windows soit en français ou en anglais.</li>
  <li>Autoriser <code>j.martin</code> à ouvrir une session à distance (RDP) sur ce poste, sans le rendre administrateur.</li>
  <li>Désactiver le compte <code>j.martin</code> pendant son congé, sans le supprimer.</li>
</ol>
<p>Expliquez ensuite pourquoi on désactive plutôt que de supprimer puis recréer le compte au retour de l'utilisateur.</p>`,
      correction: `
<pre><code class="lang-cmd">:: 1. Lister
net user
:: 2. Créer : l'astérisque fait demander le mot de passe sans l'afficher
net user j.martin * /add /fullname:"Julien Martin"
:: 3. Nom localisé : Administrateurs en français, Administrators en anglais
net localgroup Administrateurs adm.dupont /add
:: 4. Groupe Utilisateurs du Bureau à distance
net localgroup "Utilisateurs du Bureau à distance" j.martin /add
:: 5. Désactiver
net user j.martin /active:no</code></pre>
<pre><code class="lang-powershell"># 1. Lister
Get-LocalUser | Select-Object Name, Enabled, LastLogon
# 2. Créer : mot de passe saisi de façon masquée
$mdp = Read-Host -AsSecureString -Prompt 'Mot de passe'
New-LocalUser -Name 'j.martin' -FullName 'Julien Martin' -Password $mdp
# 3. Par le SID du groupe Administrateurs : indépendant de la langue
Add-LocalGroupMember -SID 'S-1-5-32-544' -Member 'adm.dupont'
# 4. Utilisateurs du Bureau à distance : S-1-5-32-555
Add-LocalGroupMember -SID 'S-1-5-32-555' -Member 'j.martin'
# 5. Désactiver
Disable-LocalUser -Name 'j.martin'</code></pre>
<ul>
  <li>Les noms des groupes intégrés sont <strong>traduits</strong> selon la langue du système, mais leurs <strong>SID sont fixes</strong> (<code>S-1-5-32-544</code> pour Administrateurs, <code>S-1-5-32-555</code> pour Utilisateurs du Bureau à distance) : un script qui les désigne par SID fonctionne partout.</li>
  <li><code>Read-Host -AsSecureString</code> et l'astérisque de <code>net user</code> évitent d'écrire un mot de passe en clair dans un script, un historique ou une capture d'écran.</li>
  <li>Le groupe <strong>Utilisateurs du Bureau à distance</strong> autorise l'ouverture de session RDP sans donner les droits d'administration (le Bureau à distance doit par ailleurs être activé sur le poste).</li>
</ul>
<p><strong>Désactiver plutôt que supprimer</strong> : Windows identifie un compte par son <strong>SID</strong>, pas par son nom. Un compte supprimé puis recréé reçoit un <strong>nouveau SID</strong> : toutes les autorisations NTFS et les appartenances de l'ancien compte sont perdues, et les listes de droits affichent des SID orphelins sous forme numérique.</p>
<p><strong>Erreurs fréquentes</strong> : écrire <code>net user j.martin MotDePasse /add</code> (mot de passe en clair dans l'historique) ; ajouter <code>j.martin</code> aux Administrateurs « pour qu'il puisse se connecter à distance » ; utiliser le nom anglais <code>Administrators</code> sur un Windows en français.</p>`
    },
    {
      titre: "Diagnostiquer trois refus d'accès liés au contrôle de compte d'utilisateur",
      niveau: 2,
      enonce: `
<p>Le technicien <code>adm.dupont</code>, membre du groupe Administrateurs du poste <code>PC-SIE-012</code>, rencontre trois difficultés dans la même matinée.</p>
<p><strong>Symptôme 1.</strong> Il ouvre le Bloc-notes depuis le menu Démarrer pour corriger <code>C:&#92;Program Files&#92;AppMetier&#92;config.ini</code> : l'enregistrement échoue avec « Accès refusé ». Dans la même console, il obtient :</p>
<pre class="terminal">C:&#92;Users&#92;adm.dupont&gt; whoami /groups /fo list
(extrait)
Nom du groupe: Étiquette obligatoire&#92;Niveau obligatoire moyen
Type:          Nom
SID:           S-1-16-8192

Nom du groupe: BUILTIN&#92;Administrateurs
Type:          Alias
SID:           S-1-5-32-544
Attributs:     Groupe utilisé pour les refus uniquement</pre>
<p><strong>Symptôme 2.</strong> Il ouvre ensuite une console « en tant qu'administrateur » : la modification fonctionne, mais le lecteur réseau <code>P:</code> connecté dans sa session est introuvable depuis cette console.</p>
<p><strong>Symptôme 3.</strong> Depuis son poste, il tente d'ouvrir <code>&#92;&#92;PC-SIE-013&#92;C$</code> avec le compte local <code>PC-SIE-013&#92;admin.local</code>, membre des Administrateurs de ce poste : accès refusé. Un collègue y parvient avec <code>DURAND&#92;adm.dupont</code>, membre des Administrateurs de PC-SIE-013 par le domaine.</p>
<p>Expliquez chacun des trois symptômes et la bonne façon de procéder. Indiquez aussi ce qui se serait passé s'il avait utilisé l'Explorateur et accepté le bouton « Continuer » sur un dossier réservé aux administrateurs.</p>`,
      correction: `
<ol>
  <li><strong>Jeton filtré.</strong> Un administrateur reçoit deux jetons ; tout ce qu'il lance normalement utilise le <strong>jeton filtré</strong>. La sortie le prouve : le groupe Administrateurs est marqué « Groupe utilisé pour les refus uniquement » et le niveau d'intégrité est <strong>moyen</strong> (<code>S-1-16-8192</code>). Le Bloc-notes n'a donc pas les droits du groupe Administrateurs sur <code>Program Files</code>. Solution : lancer le Bloc-notes par clic droit, <strong>Exécuter en tant qu'administrateur</strong>, puis ouvrir le fichier. Dans une console élevée, <code>whoami /groups</code> afficherait « Groupe activé » et « Niveau obligatoire élevé ».</li>
  <li><strong>Deux sessions de connexion.</strong> Le jeton filtré et le jeton complet forment deux sessions de connexion distinctes ; les lecteurs réseau connectés dans l'une ne sont pas visibles dans l'autre. Solution : utiliser le chemin UNC complet (<code>&#92;&#92;SRV-FIC01&#92;…</code>) dans la console élevée, ou y reconnecter le lecteur.</li>
  <li><strong>Filtrage des comptes locaux à distance.</strong> Pour un compte <strong>local</strong> membre des Administrateurs, une connexion par le réseau reçoit par défaut un jeton filtré : l'accès à <code>C$</code>, réservé aux administrateurs, est refusé. Un compte de <strong>domaine</strong> membre des Administrateurs du poste n'est pas concerné. Solution : administrer à distance avec le compte d'administration du domaine prévu à cet effet. Ne désactivez pas UAC pour « contourner » : cela ferait tourner tous les programmes avec le jeton complet.</li>
</ol>
<p><strong>Le piège de l'Explorateur</strong> : l'Explorateur ne s'élève pas. Sur un dossier réservé aux administrateurs, il propose « Continuer » et, si l'on accepte, <strong>ajoute le compte de l'utilisateur à la liste des droits du dossier</strong>. L'accès fonctionne, mais l'ACL est polluée durablement par une entrée nominative que personne ne documentera.</p>
<p><strong>Erreurs fréquentes</strong> : conclure que le compte « n'est pas vraiment administrateur » ; baisser le niveau d'UAC ; travailler en permanence dans une console élevée.</p>`
    },
    {
      titre: "Calculer des autorisations effectives à travers un partage",
      niveau: 2,
      enonce: `
<p>Sur <code>SRV-FIC01</code>, le dossier <code>D:&#92;Donnees&#92;Commun</code> est partagé sous le nom <code>Commun</code>. Le partage a été créé par le bouton « Partage avancé » sans modifier ses autorisations par défaut. Les autorisations NTFS sont les suivantes :</p>
<table>
  <thead><tr><th>Dossier</th><th>Entrées</th></tr></thead>
  <tbody>
    <tr><td><code>Commun</code> (héritage désactivé)</td><td>Administrateurs et Système : Contrôle total ; Utilisateurs authentifiés : Lecture et exécution ; GG_Commercial : Modification (toutes avec <code>(OI)(CI)</code>)</td></tr>
    <tr><td><code>Commun&#92;Tarifs</code></td><td>Héritage seul, aucune entrée explicite</td></tr>
    <tr><td><code>Commun&#92;Contrats</code></td><td>Héritage, plus une entrée explicite : <strong>Stagiaires : Refuser le Contrôle total</strong> <code>(OI)(CI)</code></td></tr>
    <tr><td><code>Commun&#92;Contrats&#92;Modeles</code></td><td>Héritage, plus une entrée explicite : <strong>Stagiaires : Autoriser la Lecture</strong> <code>(OI)(CI)</code></td></tr>
  </tbody>
</table>
<p>Comptes : <code>j.martin</code> (GG_Compta), <code>l.petit</code> (GG_Commercial et Stagiaires), <code>s.bernard</code> (GG_Exploitation). Tous sont membres d'Utilisateurs authentifiés.</p>
<ol>
  <li>Quelle est l'autorisation de partage par défaut d'un partage créé par « Partage avancé » ?</li>
  <li>Remplissez le tableau des autorisations effectives : pour chaque cas, droits NTFS effectifs, puis accès effectif <strong>par le réseau</strong> (<code>&#92;&#92;SRV-FIC01&#92;Commun</code>).
    <ul>
      <li>a) <code>j.martin</code> sur <code>Tarifs</code> ;</li>
      <li>b) <code>l.petit</code> sur <code>Tarifs</code> ;</li>
      <li>c) <code>l.petit</code> sur <code>Contrats</code> ;</li>
      <li>d) <code>l.petit</code> sur <code>Contrats&#92;Modeles</code> ;</li>
      <li>e) <code>s.bernard</code> sur <code>Contrats</code>.</li>
    </ul>
  </li>
  <li><code>l.petit</code> se plaint : « je peux ouvrir les tarifs, mais pas les enregistrer ». Corrigez le partage selon la bonne pratique du cours et donnez le nouvel accès effectif en b).</li>
</ol>`,
      correction: `
<ol>
  <li>« Partage avancé » crée le partage avec <strong>Tout le monde : Lecture</strong>.</li>
  <li>
<table>
  <thead><tr><th>Cas</th><th>Droits NTFS effectifs</th><th>Par le réseau (partage : Lecture)</th></tr></thead>
  <tbody>
    <tr><td>a) j.martin, Tarifs</td><td>Lecture et exécution (Utilisateurs authentifiés, hérité)</td><td>Lecture</td></tr>
    <tr><td>b) l.petit, Tarifs</td><td>Modification (GG_Commercial, hérité ; cumul avec Lecture et exécution)</td><td><strong>Lecture</strong> : le partage est plus restrictif</td></tr>
    <tr><td>c) l.petit, Contrats</td><td><strong>Aucun accès</strong> : le refus explicite posé sur Contrats est évalué en premier et l'emporte sur les autorisations héritées</td><td>Aucun accès</td></tr>
    <tr><td>d) l.petit, Contrats&#92;Modeles</td><td><strong>Lecture</strong> : l'autorisation <em>explicite</em> posée sur Modeles est évaluée avant le refus <em>hérité</em> de Contrats ; le refus hérité bloque ensuite tout le reste, y compris la Modification héritée de GG_Commercial</td><td>Lecture</td></tr>
    <tr><td>e) s.bernard, Contrats</td><td>Lecture et exécution (elle n'est pas stagiaire, le refus ne la concerne pas)</td><td>Lecture</td></tr>
  </tbody>
</table>
  Rappel de l'ordre d'évaluation : refus explicites, autorisations explicites, refus hérités, autorisations héritées. Les autorisations de plusieurs groupes se cumulent ; un refus l'emporte sur une autorisation de même niveau.</li>
  <li>La bonne pratique : droits de partage <strong>larges</strong>, finesse portée par NTFS. Dans l'interface : propriétés du dossier, onglet Partage, <strong>Partage avancé</strong>, bouton <strong>Autorisations</strong> : ajouter <code>Utilisateurs authentifiés</code> avec Contrôle total, puis supprimer <code>Tout le monde</code>. En PowerShell, les cmdlets du module SMB, de la même famille que <code>New-SmbShare</code> et <code>Get-SmbShareAccess</code>, font de même :
<pre><code class="lang-powershell">Grant-SmbShareAccess -Name 'Commun' -AccountName 'Utilisateurs authentifiés' -AccessRight Full -Force
Revoke-SmbShareAccess -Name 'Commun' -AccountName 'Tout le monde' -Force
Get-SmbShareAccess -Name 'Commun'</code></pre>
  Le partage n'est plus un filtre réducteur : en b), <code>l.petit</code> obtient la <strong>Modification</strong> par le réseau, comme en local. Les autres cas ne changent pas, car c'est NTFS qui les limite.</li>
</ol>
<p><strong>Erreurs fréquentes</strong> : additionner droits de partage et droits NTFS au lieu de retenir le plus restrictif ; croire qu'un refus l'emporte toujours (un refus <em>hérité</em> cède devant une autorisation <em>explicite</em>) ; oublier que l'onglet Accès effectif ne tient pas compte des droits de partage.</p>`
    },
    {
      titre: "Résoudre quatre tickets d'accès au serveur de fichiers",
      niveau: 3,
      enonce: `
<p>Le lundi matin, quatre tickets arrivent au support de Transports Durand. Pour chacun, identifiez la cause la plus probable en vous appuyant sur les mécanismes du cours, proposez la vérification qui la confirme, puis la correction.</p>
<ol>
  <li><strong>Ticket A.</strong> La directrice a glissé-déposé dans l'Explorateur le fichier <code>Budget-2027.xlsx</code> de <code>D:&#92;Donnees&#92;Direction</code> vers <code>D:&#92;Donnees&#92;Commun</code> (même volume) pour le diffuser. Les commerciaux voient le fichier mais ne peuvent pas l'ouvrir. Sur le serveur :
<pre class="terminal">C:&#92;&gt; icacls D:&#92;Donnees&#92;Commun&#92;Budget-2027.xlsx
D:&#92;Donnees&#92;Commun&#92;Budget-2027.xlsx DURAND&#92;GG_Direction:(I)(M)
                                   AUTORITE NT&#92;Système:(I)(F)
                                   BUILTIN&#92;Administrateurs:(I)(F)

1 fichiers correctement traités ; échec du traitement de 0 fichiers</pre></li>
  <li><strong>Ticket B.</strong> Vendredi à 16 h, un technicien a ajouté <code>j.martin</code> au groupe <code>GG_Direction</code>. Lundi, <code>j.martin</code> a toujours « Accès refusé » sur le dossier Direction. Il précise qu'il ne s'est pas déconnecté depuis jeudi : il verrouille simplement sa session le soir.</li>
  <li><strong>Ticket C.</strong> Pour écarter les invités, un prestataire a ajouté sur <code>D:&#92;Donnees&#92;Archives</code> une entrée « Tout le monde : Refuser le Contrôle total ». Depuis, plus personne, administrateurs compris, n'ouvre le dossier.</li>
  <li><strong>Ticket D.</strong> L'imprimante multifonction dépose les numérisations dans le partage <code>&#92;&#92;PC-SIE-020&#92;Scans</code>, créé la semaine dernière par « Partage avancé ». Le comptable <code>j.martin</code> ouvre les fichiers numérisés depuis son poste mais ne peut ni les renommer ni les supprimer, alors qu'il a la Modification en NTFS sur le dossier.</li>
</ol>`,
      correction: `
<ol>
  <li><strong>Ticket A : déplacement sur le même volume.</strong> Un déplacement sur le même volume <strong>conserve le descripteur de sécurité d'origine</strong> : le fichier garde les entrées venues de Direction, encore marquées <code>(I)</code>, et n'a reçu aucune des entrées de Commun (ni GG_Commercial, ni Utilisateurs authentifiés). Une copie, elle, aurait hérité de la destination. Correction : réappliquer l'héritage du nouveau dossier parent.
<pre><code class="lang-powershell">icacls 'D:&#92;Donnees&#92;Commun&#92;Budget-2027.xlsx' /reset
icacls 'D:&#92;Donnees&#92;Commun&#92;Budget-2027.xlsx'</code></pre>
  Après <code>/reset</code>, les entrées affichées sont celles de Commun. Prévention : expliquer aux utilisateurs de <strong>copier</strong> (puis supprimer l'original) plutôt que de déplacer entre dossiers aux droits différents.</li>
  <li><strong>Ticket B : jeton non renouvelé.</strong> Les groupes sont inscrits dans le jeton d'accès <strong>à l'ouverture de session</strong>. Une session verrouillée puis déverrouillée garde le même jeton, sans <code>GG_Direction</code>. Vérification : <code>whoami /groups</code> sur le poste de <code>j.martin</code> ne montre pas le groupe. Correction : fermer la session et la rouvrir (ou redémarrer), puis vérifier de nouveau avec <code>whoami /groups</code>.</li>
  <li><strong>Ticket C : refus sur Tout le monde.</strong> <code>Tout le monde</code> inclut <strong>tous les comptes, administrateurs compris</strong> ; un refus explicite l'emporte sur toutes les autorisations. Correction : le <strong>propriétaire</strong> du dossier peut toujours modifier ses autorisations, et un administrateur peut en <strong>prendre possession</strong> grâce au privilège correspondant. On sauvegarde l'ACL, on rend la propriété aux Administrateurs si nécessaire, puis on retire l'entrée de refus dans la vue avancée de l'onglet Sécurité :
<pre><code class="lang-powershell">icacls 'D:&#92;Donnees&#92;Archives' /save 'C:&#92;Sauvegardes&#92;acl-archives.txt'
icacls 'D:&#92;Donnees&#92;Archives' /setowner 'BUILTIN&#92;Administrateurs'</code></pre>
  Pour écarter les invités, il suffisait de ne pas leur accorder de droit : le <strong>refus implicite</strong> fait le travail. Le refus est réservé aux exceptions ponctuelles et documentées.</li>
  <li><strong>Ticket D : droits de partage par défaut.</strong> « Partage avancé » a créé le partage avec <strong>Tout le monde : Lecture</strong> ; par le réseau, le plus restrictif l'emporte : Lecture, malgré la Modification NTFS. Vérification : <code>Get-SmbShareAccess -Name Scans</code> sur PC-SIE-020. Correction : accorder <code>Utilisateurs authentifiés : Contrôle total</code> sur le partage, retirer <code>Tout le monde</code>, et laisser NTFS porter la finesse (Modification pour le comptable et pour le compte utilisé par la multifonction).</li>
</ol>
<p><strong>Méthode</strong> : face à un « accès refusé », remontez la chaîne du cours dans l'ordre : appartenance aux groupes, jeton (session rouverte ?), entrées NTFS et leur ordre d'évaluation (onglet Accès effectif), puis droits de partage si l'accès passe par le réseau.</p>
<p><strong>Erreurs fréquentes</strong> : donner le Contrôle total « pour que ça marche » ; ajouter l'utilisateur nominativement dans l'ACL au lieu de corriger le groupe ; oublier la reconnexion après un changement de groupe.</p>`
    },
    {
      titre: "Mettre en place le dossier partagé de l'Exploitation, avec sauvegarde et retour arrière",
      niveau: 3,
      enonce: `
<p>Sur <code>SRV-FIC01</code>, vous devez créer le dossier partagé de l'Exploitation selon le besoin suivant :</p>
<ul>
  <li>le service Exploitation (<code>DURAND&#92;GG_Exploitation</code>) crée, modifie et supprime ses fichiers ;</li>
  <li>la Direction (<code>DURAND&#92;GG_Direction</code>) lit tout, sans rien modifier ;</li>
  <li>les stagiaires du service (<code>DURAND&#92;GG_Stagiaires_Exploit</code>) lisent, créent et modifient des fichiers, mais <strong>ne doivent rien pouvoir supprimer</strong> ;</li>
  <li>aucun autre utilisateur n'a accès ; Système et Administrateurs gardent le Contrôle total ;</li>
  <li>le partage s'appelle <code>Exploitation</code> et suit la bonne pratique des droits de partage.</li>
</ul>
<p>Indication : icacls accepte plusieurs droits simples entre parenthèses, séparés par une virgule, par exemple <code>(RX,W)</code> pour Lecture et exécution plus Écriture.</p>
<p>Écrivez la suite de commandes complète, de la création du dossier <code>D:&#92;Donnees&#92;Exploitation</code> à la vérification, en commençant par une sauvegarde des ACL. Indiquez comment revenir en arrière si le résultat n'est pas celui attendu, et les vérifications à réaliser avec les comptes <code>s.bernard</code> (Exploitation) et <code>j.martin</code> (Comptabilité).</p>`,
      correction: `
<pre><code class="lang-powershell"># Console PowerShell élevée sur SRV-FIC01 ; arguments icacls entre guillemets (parenthèses)
New-Item -ItemType Directory -Path 'D:&#92;Donnees&#92;Exploitation' -Force | Out-Null
New-Item -ItemType Directory -Path 'C:&#92;Sauvegardes' -Force | Out-Null

# 1. Sauvegarder les ACL d'origine
icacls 'D:&#92;Donnees&#92;Exploitation' /save 'C:&#92;Sauvegardes&#92;acl-exploitation-origine.txt' /t

# 2. Désactiver l'héritage en copiant les entrées héritées, puis retirer le groupe Utilisateurs
icacls 'D:&#92;Donnees&#92;Exploitation' /inheritance:d
icacls 'D:&#92;Donnees&#92;Exploitation' /remove 'BUILTIN&#92;Utilisateurs'

# 3. Accorder les droits aux groupes, propagés aux fichiers (OI) et sous-dossiers (CI)
icacls 'D:&#92;Donnees&#92;Exploitation' /grant 'DURAND&#92;GG_Exploitation:(OI)(CI)M'
icacls 'D:&#92;Donnees&#92;Exploitation' /grant 'DURAND&#92;GG_Direction:(OI)(CI)RX'
icacls 'D:&#92;Donnees&#92;Exploitation' /grant 'DURAND&#92;GG_Stagiaires_Exploit:(OI)(CI)(RX,W)'

# 4. Partager avec des droits larges : la finesse est portée par NTFS
New-SmbShare -Name 'Exploitation' -Path 'D:&#92;Donnees&#92;Exploitation' -FullAccess 'Utilisateurs authentifiés'

# 5. Contrôler
icacls 'D:&#92;Donnees&#92;Exploitation'
Get-SmbShareAccess -Name 'Exploitation'</code></pre>
<pre class="terminal">D:&#92;Donnees&#92;Exploitation DURAND&#92;GG_Exploitation:(OI)(CI)(M)
                        DURAND&#92;GG_Direction:(OI)(CI)(RX)
                        DURAND&#92;GG_Stagiaires_Exploit:(OI)(CI)(RX,W)
                        AUTORITE NT&#92;Système:(OI)(CI)(F)
                        BUILTIN&#92;Administrateurs:(OI)(CI)(F)
                        CREATEUR PROPRIETAIRE:(OI)(CI)(IO)(F)

1 fichiers correctement traités ; échec du traitement de 0 fichiers</pre>
<p>(Exemple représentatif : l'ordre et la présence des entrées héritées converties dépendent des droits du dossier parent.)</p>
<ul>
  <li><strong>Stagiaires</strong> : <code>(RX,W)</code> combine Lecture et exécution avec <strong>Écriture</strong>, qui permet de créer des fichiers et de les modifier <strong>sans supprimer</strong>. La Modification <code>(M)</code> aurait inclus la suppression. Point d'attention : l'entrée <code>CREATEUR PROPRIETAIRE</code>, si elle existe, donne le Contrôle total au créateur sur ses propres fichiers ; pour une interdiction stricte de supprimer, on la retire et l'on vérifie le résultat avec l'onglet Accès effectif.</li>
  <li><strong>Direction</strong> : <code>RX</code>, lecture et exécution, aucune modification.</li>
  <li><strong>Utilisateurs</strong> retiré après la conversion : il donnait la lecture à tous les comptes. Le refus implicite écarte ensuite tous les autres.</li>
  <li><strong>Partage</strong> : Contrôle total pour Utilisateurs authentifiés ; l'accès effectif par le réseau est alors égal aux droits NTFS.</li>
</ul>
<p><strong>Retour arrière</strong> : <code>Remove-SmbShare -Name 'Exploitation'</code> pour le partage, puis restauration des ACL. Le fichier de sauvegarde contient des chemins relatifs (<code>Exploitation</code>, <code>Exploitation&#92;…</code>) : on désigne donc le <strong>dossier parent</strong> :</p>
<pre><code class="lang-powershell">icacls 'D:&#92;Donnees' /restore 'C:&#92;Sauvegardes&#92;acl-exploitation-origine.txt'</code></pre>
<p><strong>Vérifications</strong> : onglet Accès effectif pour <code>s.bernard</code> (Modification attendue) et <code>j.martin</code> (aucun accès attendu) ; puis test réel depuis un poste : <code>s.bernard</code> crée, renomme et supprime un fichier de test dans <code>&#92;&#92;SRV-FIC01&#92;Exploitation</code>, <code>j.martin</code> obtient « Accès refusé ». Enfin, documenter les droits dans la fiche du partage.</p>
<p><strong>Erreurs fréquentes</strong> : oublier les guillemets autour des arguments contenant des parenthèses sous PowerShell ; restaurer en désignant le dossier lui-même au lieu de son parent ; donner Contrôle total à GG_Exploitation, ce qui lui permettrait de changer les droits.</p>`
    }
  ],
  quiz: {
    seuil: 70,
    questions: [
      { q: "Un technicien supprime par erreur le compte local j.martin, puis le recrée aussitôt avec le même nom et le même mot de passe. L'utilisateur n'accède plus à ses dossiers. Pourquoi ?", choix: ["Le nouveau compte a un nouveau SID, et les autorisations étaient attribuées à l'ancien SID", "Le mot de passe a été mal recopié", "Les autorisations NTFS des dossiers sont effacées à chaque création ou suppression d'un compte local", "Il faut redémarrer le serveur de fichiers"], bonne: 0, explication: "Windows identifie les comptes par leur SID, pas par leur nom. Le compte recréé reçoit un nouveau SID ; les entrées des ACL désignent encore l'ancien, qui apparaît sous forme numérique. Le mot de passe et le serveur ne sont pas en cause, et les ACL ne sont pas effacées." },
      { q: "Quel SID désigne le groupe local Administrateurs, quelle que soit la langue de Windows ?", choix: ["S-1-5-32-545", "S-1-1-0", "S-1-5-32-544", "S-1-5-21-...-500"], bonne: 2, explication: "S-1-5-32-544 est le SID fixe du groupe Administrateurs. S-1-5-32-545 est le groupe Utilisateurs, S-1-1-0 l'identité Tout le monde, et un SID se terminant par 500 désigne le compte Administrateur intégré, pas le groupe." },
      { q: "Pourquoi un script de préparation de poste utilise-t-il Add-LocalGroupMember -SID 'S-1-5-32-544' plutôt que le nom du groupe ?", choix: ["Parce que les noms des groupes intégrés sont traduits selon la langue du système, alors que leurs SID sont fixes", "Parce que la cmdlet refuse les noms de groupes", "Parce que le SID donne des droits supplémentaires", "Parce que le groupe Administrateurs n'a pas de nom sur Windows 11"], bonne: 0, explication: "Le groupe s'appelle Administrateurs sur un Windows en français et Administrators en anglais ; son SID ne change jamais. La cmdlet accepte aussi les noms, et le SID ne confère aucun droit particulier." },
      { q: "adm.dupont, membre des Administrateurs, ne peut pas enregistrer un fichier dans C:\\Program Files avec le Bloc-notes ouvert normalement. whoami /groups indique « Groupe utilisé pour les refus uniquement ». Que fait-il ?", choix: ["Il désactive UAC", "Il lance le Bloc-notes avec « Exécuter en tant qu'administrateur »", "Il se retire du groupe Administrateurs puis s'y ajoute de nouveau pour rafraîchir ses droits sur le dossier", "Il donne le Contrôle total à Tout le monde sur Program Files"], bonne: 1, explication: "Le programme tourne avec le jeton filtré, où le groupe Administrateurs ne sert qu'aux refus. Une élévation validée par UAC fournit le jeton complet. Désactiver UAC ou ouvrir Program Files à Tout le monde affaiblirait gravement la sécurité, et réajouter le compte au groupe ne change rien au filtrage." },
      { q: "Dans une console ouverte « en tant qu'administrateur », le lecteur réseau P: connecté dans la session normale est introuvable. Pourquoi ?", choix: ["Le lecteur a été déconnecté par l'élévation", "Les consoles élevées n'ont pas accès au réseau", "Le partage refuse les administrateurs", "Les jetons filtré et complet forment deux sessions de connexion distinctes, chacune avec ses lecteurs réseau"], bonne: 3, explication: "Le lecteur existe toujours dans la session normale ; la console élevée appartient à une autre session de connexion. On utilise le chemin UNC ou l'on reconnecte le lecteur. La console élevée a bien accès au réseau et le partage n'est pas en cause." },
      { q: "Quelle différence essentielle sépare l'autorisation Modification du Contrôle total ?", choix: ["Modification ne permet pas de supprimer, alors que Contrôle total ajoute la suppression des fichiers", "Contrôle total permet en plus de modifier les autorisations et de prendre possession", "Modification ne s'applique qu'aux dossiers", "Il n'y a aucune différence pratique"], bonne: 1, explication: "Modification permet de lire, écrire, créer et supprimer ; Contrôle total ajoute la modification des autorisations et l'appropriation. C'est pourquoi on ne donne pas le Contrôle total aux utilisateurs d'un dossier partagé : ils pourraient retirer l'accès à leurs collègues." },
      { q: "Un refus hérité du dossier parent et une autorisation explicite posée sur le sous-dossier concernent le même groupe. Que se passe-t-il ?", choix: ["L'autorisation explicite l'emporte, car elle est évaluée avant les refus hérités", "Le refus l'emporte toujours", "Windows affiche une erreur de conflit", "Les deux entrées s'annulent mutuellement et l'utilisateur n'a plus aucun droit sur le sous-dossier"], bonne: 0, explication: "L'ordre d'évaluation est : refus explicites, autorisations explicites, refus hérités, autorisations héritées. L'autorisation explicite accorde donc ses droits avant que le refus hérité soit examiné ; le refus hérité bloque seulement les droits restants." },
      { q: "Pour écarter des invités, un prestataire pose « Tout le monde : Refuser le Contrôle total » sur un dossier. Quelle est la conséquence ?", choix: ["Seuls les invités sont bloqués", "Les administrateurs ne sont pas concernés, car un refus ne s'applique jamais aux membres du groupe Administrateurs", "Tous les comptes, administrateurs compris, sont bloqués, car tous font partie de Tout le monde", "Le refus est ignoré tant que l'héritage est actif"], bonne: 2, explication: "Tout le monde inclut tous les comptes ; un refus explicite l'emporte sur toutes les autorisations, y compris celles des administrateurs. On s'en sort par le propriétaire, qui peut toujours modifier les autorisations, ou par une prise de possession. Il suffisait de ne pas accorder de droit aux invités." },
      { q: "Un fichier glissé-déposé du dossier Direction vers le dossier Commun, sur le même volume, reste illisible pour les commerciaux. Pourquoi ?", choix: ["L'Explorateur chiffre les fichiers déplacés", "Un déplacement sur le même volume conserve le descripteur de sécurité d'origine, contrairement à une copie", "Les commerciaux doivent redémarrer leur poste", "Le fichier est resté ouvert et verrouillé par Excel sur le poste de la directrice, qui l'a déplacé ce matin même"], bonne: 1, explication: "Déplacer sur le même volume conserve les autorisations d'origine ; copier crée un nouvel objet qui hérite de la destination, et un déplacement vers un autre volume se comporte comme une copie. icacls /reset réapplique l'héritage du nouveau dossier parent." },
      { q: "Un utilisateur a Lecture sur le partage et Modification en NTFS. Quel est son accès par le réseau ?", choix: ["Modification", "Contrôle total", "Aucun accès", "Lecture"], bonne: 3, explication: "Par le réseau, Windows calcule séparément les droits de partage et les droits NTFS, puis retient le plus restrictif : ici Lecture. En session locale sur la machine, seuls les droits NTFS s'appliqueraient et il aurait la Modification." },
      { q: "Le même utilisateur ouvre une session par le Bureau à distance sur le serveur et accède au dossier par son chemin local D:\\Donnees. Quel est son accès ?", choix: ["Lecture, comme par le réseau", "Modification, car seuls les droits NTFS s'appliquent en accès local", "Aucun accès, car une session de Bureau à distance ne peut pas ouvrir les dossiers partagés du serveur", "Contrôle total, car il est connecté au serveur"], bonne: 1, explication: "En accès local, y compris par le Bureau à distance, la demande ne passe pas par le partage : seuls les droits NTFS comptent. C'est pour cela que la finesse se porte sur NTFS, qui s'applique dans tous les cas." },
      { q: "Quelle est la pratique recommandée pour combiner droits de partage et droits NTFS ?", choix: ["Droits de partage larges (par exemple Contrôle total pour Utilisateurs authentifiés) et finesse portée par NTFS", "Droits de partage fins et NTFS en Contrôle total pour Tout le monde", "Droits identiques et détaillés sur les deux couches", "Aucun droit de partage, seulement NTFS"], bonne: 0, explication: "Gérer finement les deux couches double le travail et les erreurs ; NTFS s'applique en local comme à distance. Des NTFS en Contrôle total pour Tout le monde exposeraient tout, comme dans le cas réel du rançongiciel. Sans aucun droit de partage, personne n'accéderait par le réseau." },
      { q: "Sous PowerShell, icacls D:\\Test /grant Utilisateurs:(OI)(CI)M échoue avec un message indiquant que le terme « OI » n'est pas reconnu. Que faut-il corriger ?", choix: ["Remplacer icacls par cacls", "Lancer la console en administrateur, car icacls ne lit pas les indicateurs d'héritage sans élévation", "Placer l'argument entre guillemets : \"Utilisateurs:(OI)(CI)M\"", "Écrire les indicateurs en minuscules"], bonne: 2, explication: "Dans PowerShell, les parenthèses ont une signification : (OI) est interprété comme une commande à exécuter. Entre guillemets, l'argument est transmis tel quel à icacls. Les droits d'administrateur et la casse ne sont pas en cause, et cacls est un outil obsolète." },
      { q: "Pourquoi les partages administratifs C$ et ADMIN$ sont-ils un enjeu de sécurité, et quelle mesure du cours limite le risque ?", choix: ["Ils sont accessibles à tous les utilisateurs ; il faut les renommer", "Le signe $ les chiffre ; aucune mesure n'est nécessaire", "Ils n'existent que sur les serveurs ; il faut désactiver SMB sur les postes", "Un attaquant qui a volé un compte d'administration s'en sert pour se propager ; un mot de passe d'administration local unique par poste (Windows LAPS) limite ce risque"], bonne: 3, explication: "C$ et ADMIN$ sont réservés aux administrateurs, utiles au support et à un attaquant muni d'un compte d'administration : c'est ainsi que les rançongiciels se propagent. LAPS rend le mot de passe local unique par poste, et le pare-feu filtre SMB entre postes. Le $ masque le partage sans le protéger." }
    ]
  },
  tp: {
    titre: "Comptes, UAC, autorisations NTFS et partage sur un poste Windows 11",
    duree: "2 h 30",
    objectif: "Créer des comptes et des groupes locaux, observer le jeton filtré d'un administrateur, poser des autorisations NTFS avec héritage, refus et autorisations explicites, vérifier les autorisations effectives, observer l'effet d'un déplacement, puis partager un dossier et constater la règle du plus restrictif.",
    materiel: [
      "La VM Windows 11 Entreprise d'évaluation PC-SIE-012 du TP m02-c01 (4 Go de RAM), avec un instantané pris avant le TP",
      "Le compte local admin.local membre des Administrateurs",
      "Un éditeur de texte pour le compte rendu"
    ],
    etapes: [
      { titre: "Prendre un instantané et créer les comptes", html: `
<p>Prenez l'instantané <code>03-avant-tp-c02</code>. Ouvrez une session avec <code>admin.local</code>, puis PowerShell <strong>en administrateur</strong> :</p>
<pre><code class="lang-powershell">$mdp = Read-Host -AsSecureString -Prompt 'Mot de passe des comptes de test'
New-LocalUser -Name 'j.martin'   -FullName 'Julien Martin'   -Password $mdp
New-LocalUser -Name 's.bernard'  -FullName 'Sandrine Bernard' -Password $mdp
New-LocalUser -Name 'l.petit'    -FullName 'Lucas Petit'     -Password $mdp
New-LocalUser -Name 'adm.dupont' -FullName 'Admin Dupont'    -Password $mdp
Add-LocalGroupMember -SID 'S-1-5-32-545' -Member 'j.martin', 's.bernard', 'l.petit'
Add-LocalGroupMember -SID 'S-1-5-32-544' -Member 'adm.dupont'
Get-LocalUser | Select-Object Name, Enabled, SID</code></pre>
<p>Relevez le SID de chaque compte : tous commencent par la même racine (celle du poste) et se terminent par un RID de 1000 ou plus. Repérez l'Administrateur intégré (RID 500) et l'Invité (RID 501), désactivés.</p>` },
      { titre: "Créer les groupes locaux du TP", html: `
<p>La cmdlet <code>New-LocalGroup</code>, de la même famille que <code>New-LocalUser</code>, crée un groupe local :</p>
<pre><code class="lang-powershell">New-LocalGroup -Name 'GL_Compta'    -Description 'Comptabilité, modification'
New-LocalGroup -Name 'GL_Direction' -Description 'Direction, lecture'
New-LocalGroup -Name 'GL_Stagiaires' -Description 'Stagiaires'
Add-LocalGroupMember -Group 'GL_Compta'     -Member 'j.martin'
Add-LocalGroupMember -Group 'GL_Stagiaires' -Member 'l.petit'
Get-LocalGroupMember -Group 'GL_Compta'</code></pre>
<p>Vérifiez aussi le résultat avec la commande historique <code>net localgroup GL_Compta</code>.</p>` },
      { titre: "Observer le jeton filtré et l'élévation", html: `
<p>Fermez la session et ouvrez-en une avec <code>adm.dupont</code>. Dans un Terminal <strong>non élevé</strong> :</p>
<pre><code class="lang-cmd">whoami /groups | findstr /i "Administrateurs Niveau"</code></pre>
<p>Chaque ligne affichée comporte le nom du groupe, son type, son SID et ses attributs. Une ligne supplémentaire concernant un groupe « Compte local et membre du groupe Administrateurs » peut apparaître : c'est une identité calculée par Windows pour les comptes locaux administrateurs.</p>
<p>Notez l'attribut du groupe <code>BUILTIN&#92;Administrateurs</code> (« Groupe utilisé pour les refus uniquement ») et le niveau obligatoire (« moyen »). Ouvrez ensuite un Terminal par clic droit, <strong>Exécuter en tant qu'administrateur</strong> : l'invite UAC demande un simple consentement. Relancez la commande : le groupe est « Groupe activé » et le niveau est « élevé ».</p>
<p>Ouvrez enfin une session avec <code>j.martin</code>, compte standard, et tentez de lancer un Terminal en administrateur : l'invite UAC demande cette fois les <strong>identifiants</strong> d'un compte administrateur. Annulez.</p>` },
      { titre: "Poser les autorisations NTFS du dossier Comptabilité", html: `
<p>De nouveau avec <code>admin.local</code>, en PowerShell élevé :</p>
<pre><code class="lang-powershell">New-Item -ItemType Directory -Path 'C:&#92;Donnees&#92;Comptabilite&#92;Paie' -Force | Out-Null
New-Item -ItemType Directory -Path 'C:&#92;Donnees&#92;Commun' -Force | Out-Null
New-Item -ItemType Directory -Path 'C:&#92;Sauvegardes' -Force | Out-Null
icacls 'C:&#92;Donnees&#92;Comptabilite' /save 'C:&#92;Sauvegardes&#92;acl-compta.txt' /t
icacls 'C:&#92;Donnees&#92;Comptabilite' /inheritance:d
icacls 'C:&#92;Donnees&#92;Comptabilite' /remove 'BUILTIN&#92;Utilisateurs'
icacls 'C:&#92;Donnees&#92;Comptabilite' /remove 'AUTORITE NT&#92;Utilisateurs authentifiés'
icacls 'C:&#92;Donnees&#92;Comptabilite' /grant 'GL_Compta:(OI)(CI)M'
icacls 'C:&#92;Donnees&#92;Comptabilite' /grant 'GL_Direction:(OI)(CI)RX'
icacls 'C:&#92;Donnees&#92;Comptabilite'
icacls 'C:&#92;Donnees&#92;Comptabilite&#92;Paie'</code></pre>
<p>Sur la racine, aucune entrée ne doit porter <code>(I)</code> ; sur <code>Paie</code>, toutes les entrées doivent porter <code>(I)</code>. Une commande <code>/remove</code> qui vise un compte absent de l'ACL se termine sans erreur et ne change rien : c'est normal. Tentez aussi, volontairement, la commande sans guillemets <code>icacls C:&#92;Donnees&#92;Comptabilite /grant GL_Direction:(OI)(CI)RX</code> et notez le message d'erreur de PowerShell.</p>` },
      { titre: "Vérifier les autorisations effectives, puis par un test réel", html: `
<p>Dans l'Explorateur, propriétés de <code>C:&#92;Donnees&#92;Comptabilite</code>, onglet Sécurité, <strong>Avancé</strong>, onglet <strong>Accès effectif</strong> : sélectionnez <code>s.bernard</code>, puis <code>j.martin</code>, et cliquez sur « Afficher l'accès effectif ». Relevez les différences.</p>
<p>Testez ensuite réellement avec l'identité de chaque utilisateur, sans fermer votre session :</p>
<pre><code class="lang-cmd">runas /user:PC-SIE-012&#92;j.martin cmd
rem dans la nouvelle fenêtre ouverte au nom de j.martin :
echo test &gt; C:&#92;Donnees&#92;Comptabilite&#92;Paie&#92;essai.txt
type C:&#92;Donnees&#92;Comptabilite&#92;Paie&#92;essai.txt</code></pre>
<p>Recommencez avec <code>s.bernard</code> : la commande <code>type</code> doit répondre « Accès refusé ». Laissez la fenêtre de <code>s.bernard</code> ouverte, ajoutez-la au groupe <code>GL_Direction</code> depuis votre console d'administration, et relancez <code>type</code> dans <strong>sa fenêtre déjà ouverte</strong> : toujours refusé, car son jeton a été construit à l'ouverture. Ouvrez une nouvelle fenêtre <code>runas</code> pour <code>s.bernard</code> : la lecture fonctionne, l'écriture reste refusée.</p>` },
      { titre: "Refus explicite, autorisation explicite et ordre d'évaluation", html: `
<p>Accordez d'abord à <code>GL_Stagiaires</code> la Lecture sur la racine : <code>icacls 'C:&#92;Donnees&#92;Comptabilite' /grant 'GL_Stagiaires:(OI)(CI)R'</code>. Puis, dans la vue avancée de l'onglet Sécurité de <code>C:&#92;Donnees&#92;Comptabilite&#92;Paie</code>, cliquez sur <strong>Ajouter</strong>, choisissez le principal <code>GL_Stagiaires</code>, le type <strong>Refuser</strong>, « Ce dossier, les sous-dossiers et les fichiers », et l'autorisation de base <strong>Contrôle total</strong>.</p>
<p>Créez ensuite le sous-dossier <code>Paie&#92;Modeles</code> et donnez-y à <code>GL_Stagiaires</code> une <strong>autorisation explicite</strong> de Lecture. Affichez les ACL : icacls signale le refus par l'indicateur <code>(DENY)</code>.</p>
<pre><code class="lang-powershell">New-Item -ItemType Directory -Path 'C:&#92;Donnees&#92;Comptabilite&#92;Paie&#92;Modeles' -Force | Out-Null
icacls 'C:&#92;Donnees&#92;Comptabilite&#92;Paie&#92;Modeles' /grant 'GL_Stagiaires:(OI)(CI)R'
icacls 'C:&#92;Donnees&#92;Comptabilite&#92;Paie'
icacls 'C:&#92;Donnees&#92;Comptabilite&#92;Paie&#92;Modeles'</code></pre>
<p>Avec <code>runas /user:PC-SIE-012&#92;l.petit cmd</code>, vérifiez que <code>l.petit</code> lit la racine, n'ouvre pas <code>Paie</code> (refus explicite) mais liste <code>Paie&#92;Modeles</code> par son chemin complet (<code>dir C:&#92;Donnees&#92;Comptabilite&#92;Paie&#92;Modeles</code>) : l'autorisation explicite passe avant le refus hérité. (Par défaut, Windows n'exige aucun droit sur les dossiers intermédiaires pour atteindre un chemin complet : c'est pourquoi le refus sur <code>Paie</code> n'empêche pas d'atteindre <code>Modeles</code>.) Contrôlez le tout avec l'onglet Accès effectif.</p>` },
      { titre: "Comparer copie et déplacement", html: `
<pre><code class="lang-powershell">Set-Content -Path 'C:&#92;Donnees&#92;Comptabilite&#92;bilan.txt'  -Value 'bilan'
Set-Content -Path 'C:&#92;Donnees&#92;Comptabilite&#92;budget.txt' -Value 'budget'
Copy-Item -Path 'C:&#92;Donnees&#92;Comptabilite&#92;bilan.txt'  -Destination 'C:&#92;Donnees&#92;Commun&#92;'
Move-Item -Path 'C:&#92;Donnees&#92;Comptabilite&#92;budget.txt' -Destination 'C:&#92;Donnees&#92;Commun&#92;'
icacls 'C:&#92;Donnees&#92;Commun&#92;bilan.txt'
icacls 'C:&#92;Donnees&#92;Commun&#92;budget.txt'</code></pre>
<p>Le fichier <strong>copié</strong> porte les entrées héritées de <code>Commun</code> ; le fichier <strong>déplacé</strong> porte encore les entrées de <code>Comptabilite</code> (GL_Compta, GL_Direction), toujours marquées <code>(I)</code> alors qu'elles ne viennent pas de son nouveau parent. Vérifiez avec <code>runas</code> que <code>s.bernard</code> ne peut pas modifier <code>budget.txt</code>. Corrigez avec <code>icacls 'C:&#92;Donnees&#92;Commun&#92;budget.txt' /reset</code> et affichez de nouveau ses ACL.</p>` },
      { titre: "Partager le dossier et constater la règle du plus restrictif", html: `
<pre><code class="lang-powershell">New-SmbShare -Name 'Comptabilite' -Path 'C:&#92;Donnees&#92;Comptabilite' -ReadAccess 'Tout le monde'
Get-SmbShareAccess -Name 'Comptabilite'</code></pre>
<p>Ce partage reproduit le réglage par défaut de « Partage avancé ». Avec <code>runas /user:PC-SIE-012&#92;j.martin cmd</code>, passez par le réseau, même en local, grâce au chemin UNC :</p>
<pre><code class="lang-cmd">type &#92;&#92;localhost&#92;Comptabilite&#92;Paie&#92;essai.txt
echo reseau &gt; &#92;&#92;localhost&#92;Comptabilite&#92;Paie&#92;reseau.txt</code></pre>
<p>La lecture fonctionne, l'écriture est refusée : Lecture (partage) et Modification (NTFS) donnent Lecture. Appliquez la bonne pratique, puis refaites le test : l'écriture fonctionne.</p>
<pre><code class="lang-powershell">Grant-SmbShareAccess -Name 'Comptabilite' -AccountName 'Utilisateurs authentifiés' -AccessRight Full -Force
Revoke-SmbShareAccess -Name 'Comptabilite' -AccountName 'Tout le monde' -Force
Get-SmbShareAccess -Name 'Comptabilite'
Get-SmbShare</code></pre>
<p>Dans la liste de <code>Get-SmbShare</code>, repérez les partages administratifs <code>ADMIN$</code>, <code>C$</code> et <code>IPC$</code>, puis ouvrez la console Dossiers partagés de la Gestion de l'ordinateur pour voir la session ouverte par <code>j.martin</code>.</p>` },
      { titre: "Restaurer les ACL et rédiger le compte rendu", html: `
<p>Testez la restauration des ACL sauvegardées à l'étape 4. Le fichier contient des chemins relatifs à partir de <code>Comptabilite</code> : désignez le dossier parent.</p>
<pre><code class="lang-powershell">Remove-SmbShare -Name 'Comptabilite' -Force
icacls 'C:&#92;Donnees' /restore 'C:&#92;Sauvegardes&#92;acl-compta.txt'
icacls 'C:&#92;Donnees&#92;Comptabilite'</code></pre>
<p>Les entrées <code>(I)</code> héritées d'origine réapparaissent sur la racine. Rédigez le compte rendu : SID relevés, sorties de <code>whoami /groups</code> avant et après élévation, ACL des étapes 4, 6 et 7, résultats des tests <code>runas</code> et du partage. Revenez enfin à l'instantané <code>03-avant-tp-c02</code> si vous voulez repartir d'un poste propre pour le chapitre suivant.</p>` }
    ],
    verification: [
      "Les quatre comptes existent, adm.dupont est membre du groupe S-1-5-32-544 et les SID relevés se terminent par un RID de 1000 ou plus",
      "whoami /groups montre le groupe Administrateurs « utilisé pour les refus uniquement » et le niveau moyen en console normale, « activé » et niveau élevé en console élevée",
      "La racine Comptabilite n'a plus d'entrée (I) et Paie n'a que des entrées (I), sans Utilisateurs",
      "s.bernard obtient Accès refusé, puis la lecture seulement après une nouvelle ouverture de session runas",
      "l.petit lit Paie\\Modeles mais pas Paie, et icacls affiche l'entrée (DENY) sur Paie",
      "Le fichier déplacé garde les entrées de Comptabilite jusqu'à icacls /reset, le fichier copié hérite de Commun",
      "L'écriture par \\\\localhost\\Comptabilite est refusée avec Tout le monde : Lecture, puis acceptée avec Utilisateurs authentifiés : Contrôle total",
      "La restauration par icacls /restore sur C:\\Donnees fait réapparaître les entrées d'origine"
    ],
    pourAllerPlusLoin: `
<p>Créez un dossier de dépôt <code>C:&#92;Donnees&#92;Depot</code> où les membres de <code>GL_Stagiaires</code> peuvent créer des fichiers sans pouvoir lire ceux des autres : utilisez la vue avancée et les autorisations spéciales (création de fichiers et écriture de données, sur « ce dossier seulement »), et l'entrée <code>CREATEUR PROPRIETAIRE</code> pour que chacun garde la main sur ses propres fichiers. Vérifiez le résultat avec l'onglet Accès effectif et des tests <code>runas</code>. Activez ensuite la commande <code>sudo</code> de Windows 11 (Paramètres, Système, Pour les développeurs) et comparez son comportement avec « Exécuter en tant qu'administrateur ».</p>`
  }
});

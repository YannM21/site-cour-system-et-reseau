COURSE.registerChapter({
  id: "m10-c04",
  objectifs: [
    "Concevoir une arborescence d'unités d'organisation guidée par la délégation et les stratégies de groupe",
    "Créer, modifier, déverrouiller et désactiver des comptes utilisateurs avec les consoles et le module ActiveDirectory",
    "Créer des comptes en masse à partir d'un fichier CSV et gérer le cycle de vie arrivée, mobilité, départ",
    "Distinguer les types et les étendues de groupes (domaine local, global, universelle) et leurs règles d'imbrication",
    "Appliquer la méthode AGDLP pour attribuer des droits sur un dossier partagé",
    "Déléguer une tâche d'administration sur une UO et mettre en place un compte de service géré de groupe (gMSA)"
  ],
  prerequis: [
    "Chapitre m10-c03 : domaine ad.durand-transports.example créé, UO Siege, Grenoble, Serveurs et Administration",
    "Chapitre m10-c02 : objets, attributs, SID, noms distinctifs, unités d'organisation",
    "Chapitre m02-c02 : droits NTFS, héritage et commande icacls",
    "Chapitres m04-c03 et m04-c04 : pipeline, boucles et scripts PowerShell"
  ],
  cours: `
<h2>Introduction : l'annuaire au quotidien</h2>
<p>Le domaine de Transports Durand existe depuis m10-c03, mais il est vide. Ce chapitre traite du travail qui occupera la plus grande part de votre temps d'administrateur Active Directory : créer les comptes des nouveaux arrivants, réinitialiser des mots de passe, déverrouiller des comptes, désactiver les comptes des partants, et surtout organiser les groupes qui donnent accès aux ressources. Au service d'assistance (<em>helpdesk</em>), « mon compte est bloqué » et « je n'ai pas accès au dossier de la compta » font partie des demandes les plus fréquentes.</p>
<p>Ces gestes sont simples un par un. Leur difficulté vient de l'échelle et du temps : au bout de trois ans sans méthode, un annuaire contient des comptes d'anciens salariés encore actifs, des droits donnés nominativement sur des dizaines de dossiers et des groupes dont personne ne connaît l'usage. Ce chapitre vous donne une organisation (les unités d'organisation), une méthode d'attribution des droits (AGDLP) et des outils d'automatisation (PowerShell) pour éviter cette dérive.</p>

<h2>1. Concevoir l'arborescence des unités d'organisation</h2>
<h3>Les deux seules bonnes raisons de créer une UO</h3>
<p>Comme vu en m10-c02, une unité d'organisation sert à deux choses : <strong>déléguer</strong> l'administration d'un ensemble d'objets et <strong>lier des stratégies de groupe</strong> à cet ensemble. Ce sont les seuls critères de conception. Une UO ne donne aucun droit sur un dossier partagé et ne sert pas à « ranger joliment » : reproduire l'organigramme complet de l'entreprise, avec une UO par équipe de trois personnes, produit une arborescence profonde qu'il faudra réorganiser à chaque réorganisation interne.</p>
<p>Quelques règles éprouvées :</p>
<ul>
  <li><strong>Séparer utilisateurs et ordinateurs</strong> : les stratégies de groupe distinguent configuration ordinateur et configuration utilisateur (m10-c05) ; mélanger les deux types d'objets dans une même UO complique tout.</li>
  <li><strong>Isoler les comptes privilégiés et les serveurs</strong> : ils reçoivent des stratégies plus strictes et ne sont administrés que par l'équipe informatique.</li>
  <li><strong>Rester peu profond</strong> : trois ou quatre niveaux suffisent dans une PME.</li>
  <li><strong>Ne rien laisser dans les conteneurs par défaut</strong> <code>Users</code> et <code>Computers</code>, sur lesquels aucune stratégie de groupe ne peut être liée.</li>
</ul>
<h3>L'arborescence de Transports Durand</h3>
<p>Les utilisateurs du siège sont rangés par service, car les stratégies de groupe diffèrent légèrement d'un service à l'autre (lecteurs réseau, applications) ; ceux de l'agence sont regroupés, car un correspondant local pourra un jour les administrer. Cette structure reprend le nom distinctif donné en exemple en m10-c02.</p>
<pre class="schema">ad.durand-transports.example
+-- Domain Controllers            (UO par défaut : SRV-DC01, SRV-DC02)
+-- Siege
|   +-- Direction       +-- Utilisateurs
|   +-- Comptabilite    +-- Utilisateurs     (j.martin)
|   +-- Exploitation    +-- Utilisateurs
|   +-- Commercial      +-- Utilisateurs     (l.petit)
|   +-- Informatique    +-- Utilisateurs
|   +-- Postes                               (PC-SIE-001 a PC-SIE-040)
+-- Grenoble
|   +-- Utilisateurs                         (s.bernard)
|   +-- Postes                               (PC-GRE-001 a PC-GRE-010)
+-- Serveurs                                 (SRV-FIC01)
+-- Groupes                                  (groupes GG_ et DL_)
+-- Administration
|   +-- Comptes-Admin                        (adm.dupont)
|   +-- Comptes-Service
+-- Desactives                               (comptes des partants, en attente de suppression)</pre>
<p>Les UO <code>Siege</code>, <code>Grenoble</code>, leurs sous-UO <code>Postes</code>, <code>Serveurs</code>, <code>Administration</code> et <code>Comptes-Admin</code> ont été créées en m10-c03. Une boucle crée le reste :</p>
<pre><code class="lang-powershell">$dom = 'DC=ad,DC=durand-transports,DC=example'
foreach ($service in 'Direction', 'Comptabilite', 'Exploitation', 'Commercial', 'Informatique') {
    New-ADOrganizationalUnit -Name $service -Path "OU=Siege,$dom"
    New-ADOrganizationalUnit -Name 'Utilisateurs' -Path "OU=$service,OU=Siege,$dom"
}
New-ADOrganizationalUnit -Name 'Utilisateurs' -Path "OU=Grenoble,$dom"
New-ADOrganizationalUnit -Name 'Groupes' -Path $dom
New-ADOrganizationalUnit -Name 'Comptes-Service' -Path "OU=Administration,$dom"
New-ADOrganizationalUnit -Name 'Desactives' -Path $dom

Get-ADOrganizationalUnit -Filter * | Sort-Object DistinguishedName | Format-Table Name, DistinguishedName</code></pre>
<p>Toutes ces UO sont protégées contre la suppression accidentelle (option cochée par défaut). Pour supprimer volontairement une UO, il faut d'abord décocher cette protection dans l'onglet <em>Objet</em> de ses propriétés, ou exécuter <code>Set-ADOrganizationalUnit -ProtectedFromAccidentalDeletion $false</code>.</p>

<h2>2. Les comptes utilisateurs</h2>
<h3>Les consoles</h3>
<p>Deux consoles graphiques coexistent. <strong>Utilisateurs et ordinateurs Active Directory</strong> (<code>dsa.msc</code>), la console historique, reste la plus utilisée ; activez son menu <em>Affichage</em>, <em>Fonctionnalités avancées</em> pour voir l'onglet <em>Éditeur d'attributs</em> et l'onglet <em>Objet</em>. Le <strong>Centre d'administration Active Directory</strong> (<code>dsac.msc</code>) est plus récent : il donne accès à la corbeille Active Directory (m10-c07) et aux stratégies de mot de passe affinées, et il affiche dans son volet inférieur, l'<em>Historique de Windows PowerShell</em>, la commande correspondant à chaque action réalisée à la souris. C'est un excellent moyen d'apprendre les cmdlets.</p>
<h3>Les conventions de nommage</h3>
<p>Avant le premier compte, fixez et documentez les conventions. Chez Transports Durand :</p>
<table>
  <thead><tr><th>Attribut</th><th>Convention</th><th>Exemple</th></tr></thead>
  <tbody>
    <tr><td>Nom d'ouverture de session (<code>sAMAccountName</code>)</td><td>initiale du prénom, point, nom, en minuscules, sans accent ; homonyme : deux lettres du prénom</td><td><code>j.martin</code>, puis <code>ju.martin</code></td></tr>
    <tr><td>Nom d'utilisateur principal (<code>userPrincipalName</code>)</td><td>même préfixe, suffixe public</td><td><code>j.martin@durand-transports.example</code></td></tr>
    <tr><td>Nom complet (<code>name</code>, <code>displayName</code>)</td><td>Prénom Nom</td><td>Julien Martin</td></tr>
    <tr><td>Compte d'administration</td><td>préfixe <code>adm.</code></td><td><code>adm.dupont</code></td></tr>
    <tr><td>Groupes</td><td><code>GG_</code> global, <code>DL_</code> domaine local</td><td><code>GG_Comptabilite</code></td></tr>
  </tbody>
</table>
<p>Le suffixe UPN public, annoncé en m10-c02 pour l'identité hybride, doit d'abord être déclaré dans la forêt :</p>
<pre><code class="lang-powershell">Set-ADForest -Identity 'ad.durand-transports.example' -UPNSuffixes @{ Add = 'durand-transports.example' }
(Get-ADForest).UPNSuffixes</code></pre>
<h3>Créer un compte</h3>
<p>Voici la création complète du compte de Julien Martin, comptable au siège. Remarquez le nombre d'attributs renseignés : un annuaire bien tenu sert aussi d'annuaire téléphonique, de source pour la messagerie et de base pour les audits.</p>
<pre><code class="lang-powershell">$ou = 'OU=Utilisateurs,OU=Comptabilite,OU=Siege,DC=ad,DC=durand-transports,DC=example'
New-ADUser -Name 'Julien Martin' &#96;
    -GivenName 'Julien' -Surname 'Martin' -DisplayName 'Julien Martin' &#96;
    -SamAccountName 'j.martin' &#96;
    -UserPrincipalName 'j.martin@durand-transports.example' &#96;
    -Department 'Comptabilité' -Title 'Comptable' -Office 'Lyon' -Company 'Transports Durand' &#96;
    -Path $ou &#96;
    -AccountPassword (Read-Host -AsSecureString -Prompt 'Mot de passe initial') &#96;
    -ChangePasswordAtLogon $true &#96;
    -Enabled $true

Get-ADUser -Identity 'j.martin' -Properties Department, Office, whenCreated</code></pre>
<p>Sans <code>-AccountPassword</code>, le compte serait créé désactivé ; sans <code>-Enabled $true</code>, il le serait aussi. <code>-ChangePasswordAtLogon $true</code> oblige l'utilisateur à choisir son propre mot de passe à la première ouverture de session : le technicien ne doit jamais connaître durablement le mot de passe d'un utilisateur. Le mot de passe initial respecte la stratégie de mots de passe du domaine, définie dans la <em>Default Domain Policy</em> (m10-c05) ; les politiques de mots de passe et l'authentification multifacteur sont traitées en m13-c05.</p>
<h3>Créer des comptes en masse</h3>
<p>Lors de la mise en place du domaine, il faut créer cinquante comptes. On prépare un fichier CSV avec le service des ressources humaines, puis une boucle fait le travail :</p>
<pre class="schema">Prenom;Nom;Login;Service;Site;Fonction
Julien;Martin;j.martin;Comptabilite;Siege;Comptable
Sandrine;Bernard;s.bernard;Exploitation;Grenoble;Exploitante
Lucas;Petit;l.petit;Commercial;Siege;Commercial</pre>
<pre><code class="lang-powershell">$dom = 'DC=ad,DC=durand-transports,DC=example'
$mdp = Read-Host -AsSecureString -Prompt 'Mot de passe initial commun'

Import-Csv -Path 'C:&#92;Admin&#92;arrivees.csv' -Delimiter ';' -Encoding UTF8 | ForEach-Object {
    if ($_.Site -eq 'Grenoble') { $ou = "OU=Utilisateurs,OU=Grenoble,$dom" }
    else { $ou = "OU=Utilisateurs,OU=$($_.Service),OU=Siege,$dom" }

    if (Get-ADUser -Filter "SamAccountName -eq '$($_.Login)'") {
        Write-Warning "$($_.Login) existe déjà : compte ignoré"
        return
    }
    New-ADUser -Name "$($_.Prenom) $($_.Nom)" -GivenName $_.Prenom -Surname $_.Nom &#96;
        -DisplayName "$($_.Prenom) $($_.Nom)" -SamAccountName $_.Login &#96;
        -UserPrincipalName "$($_.Login)@durand-transports.example" &#96;
        -Department $_.Service -Title $_.Fonction -Office $_.Site -Path $ou &#96;
        -AccountPassword $mdp -ChangePasswordAtLogon $true -Enabled $true
    Write-Output "Créé : $($_.Login) dans $ou"
}</code></pre>
<p>Plusieurs détails comptent. Le contrôle d'existence avec <code>Get-ADUser -Filter</code> évite une erreur en cas d'homonyme ou de relance du script ; on utilise <code>-Filter</code> et non <code>-Identity</code>, car <code>Get-ADUser -Identity</code> déclenche une erreur quand le compte n'existe pas. Dans une boucle <code>ForEach-Object</code>, l'instruction <code>return</code> passe à l'élément suivant. Le fichier est lu en UTF-8, pour conserver les accents. Le paramètre <code>-Encoding UTF8</code> d'<code>Import-Csv</code> se comporte de la même façon dans Windows PowerShell 5.1 et dans PowerShell 7. Enfin, le mot de passe initial commun n'est acceptable que parce que le changement est imposé à la première connexion et que les comptes sont ouverts le jour de l'arrivée de chacun.</p>
<h3>Les opérations courantes du helpdesk</h3>
<pre><code class="lang-powershell"># Comptes verrouillés après trop d'essais
Search-ADAccount -LockedOut -UsersOnly | Format-Table Name, SamAccountName

# Déverrouiller
Unlock-ADAccount -Identity 's.bernard'

# Réinitialiser un mot de passe oublié et imposer son changement
Set-ADAccountPassword -Identity 'l.petit' -Reset -NewPassword (Read-Host -AsSecureString -Prompt 'Nouveau mot de passe')
Set-ADUser -Identity 'l.petit' -ChangePasswordAtLogon $true

# Compte d'un intérimaire qui expire automatiquement
Set-ADAccountExpiration -Identity 'l.petit' -DateTime '2027-03-31'</code></pre>
<div class="callout warn"><strong>Vérifier l'identité avant de réinitialiser</strong><p>Réinitialiser un mot de passe sur simple appel téléphonique est la porte d'entrée favorite des attaques par ingénierie sociale : un attaquant se fait passer pour un commercial en déplacement et obtient un mot de passe. Appliquez la procédure de vérification de l'entreprise (rappel sur le numéro professionnel connu, validation par le responsable, question convenue) avant toute réinitialisation, et tracez la demande dans le ticket.</p></div>
<p>Un verrouillage répété du même compte, plusieurs fois par jour, a presque toujours une cause technique : un ancien mot de passe enregistré dans un téléphone qui interroge la messagerie, dans un lecteur réseau mappé avec des identifiants, dans une tâche planifiée. La recherche de l'origine du verrouillage se fait dans les journaux de sécurité de l'émulateur PDC (événement 4740), technique vue en m10-c07.</p>

<h2>3. Le cycle de vie d'un compte</h2>
<p>Un compte suit le parcours du salarié : <strong>arrivée</strong> (création, groupes du poste), <strong>mobilité</strong> (changement de service : déplacement dans une autre UO, retrait des anciens groupes, ajout des nouveaux) et <strong>départ</strong>. Le départ est le moment critique. Comme vu en m10-c02, on ne supprime pas immédiatement un compte : on le <strong>désactive</strong>, car sa suppression détruit son SID, et avec lui tout moyen de restaurer ses accès si le départ est annulé ou si un dossier doit être récupéré.</p>
<pre><code class="lang-powershell"># Départ de Lucas Petit : désactiver, tracer, déplacer, retirer les groupes
$u = Get-ADUser -Identity 'l.petit' -Properties MemberOf
Disable-ADAccount -Identity $u
Set-ADUser -Identity $u -Description "Désactivé le $(Get-Date -Format 'yyyy-MM-dd'), ticket 4127"
$u.MemberOf | ForEach-Object { Remove-ADGroupMember -Identity $_ -Members $u -Confirm:$false }
Move-ADObject -Identity $u.DistinguishedName -TargetPath 'OU=Desactives,DC=ad,DC=durand-transports,DC=example'</code></pre>
<p>La procédure de départ de Transports Durand prévoit ensuite la suppression du compte après 90 jours, une fois les données de l'utilisateur archivées. Pour repérer les comptes oubliés, on recherche régulièrement les comptes inactifs :</p>
<pre><code class="lang-powershell">Search-ADAccount -AccountInactive -TimeSpan 90.00:00:00 -UsersOnly |
    Where-Object Enabled |
    Format-Table Name, SamAccountName, LastLogonDate</code></pre>
<p>Cette recherche s'appuie sur l'attribut <code>lastLogonTimestamp</code>, volontairement répliqué avec un retard pouvant atteindre une quinzaine de jours pour ne pas surcharger la réplication : il convient pour détecter un compte inutilisé depuis trois mois, pas pour savoir qui s'est connecté ce matin.</p>
<div class="callout cas"><strong>Cas réel</strong><p>Dans une entreprise de distribution, un commercial licencié conserve son compte actif faute de procédure de départ. Trois semaines plus tard, il se connecte au webmail et au portail d'accès distant avec ses identifiants habituels et exporte le fichier clients. L'enquête montre que l'informatique n'avait jamais été prévenue du départ. Depuis, le formulaire de sortie des ressources humaines déclenche automatiquement un ticket, et un rapport mensuel des comptes inactifs depuis plus de 60 jours est transmis au responsable informatique. La faille n'était pas technique : c'était l'absence de lien entre les ressources humaines et l'annuaire.</p></div>

<h2>4. Les groupes</h2>
<h3>Types et étendues</h3>
<p>Un groupe a un <strong>type</strong> : <strong>sécurité</strong> (il possède un SID et peut recevoir des droits) ou <strong>distribution</strong> (il ne sert qu'aux listes de diffusion de la messagerie). Il a aussi une <strong>étendue</strong> (<em>scope</em>), qui détermine qui peut en être membre et où il peut être utilisé :</p>
<table>
  <thead><tr><th>Étendue</th><th>Peut contenir</th><th>Utilisable pour des droits</th><th>Usage AGDLP</th></tr></thead>
  <tbody>
    <tr><td><strong>Globale</strong></td><td>Comptes et groupes globaux du <strong>même</strong> domaine</td><td>Dans tous les domaines de la forêt et des domaines approuvés</td><td>Regrouper des <strong>personnes</strong> par fonction : <code>GG_Comptabilite</code></td></tr>
    <tr><td><strong>Domaine local</strong></td><td>Comptes, groupes globaux et universels de toute la forêt ou de domaines approuvés, groupes domaine local du même domaine</td><td>Uniquement dans son propre domaine</td><td>Représenter un <strong>droit</strong> sur une ressource : <code>DL_Partage-Compta_RW</code></td></tr>
    <tr><td><strong>Universelle</strong></td><td>Comptes, groupes globaux et universels de toute la forêt</td><td>Dans toute la forêt</td><td>Regrouper des groupes globaux de plusieurs domaines (forêts multi-domaines)</td></tr>
  </tbody>
</table>
<p>Il existe enfin les groupes <strong>locaux</strong> de chaque machine (le groupe <em>Administrateurs</em> d'un poste, vu en m02-c02) et les groupes <strong>intégrés</strong> du domaine, créés automatiquement : <em>Admins du domaine</em>, <em>Utilisateurs du domaine</em>, <em>Administrateurs de l'entreprise</em>, <em>Administrateurs du schéma</em>, ou encore les groupes d'opérateurs. Ces derniers (<em>Opérateurs de compte</em>, <em>Opérateurs de serveur</em>, <em>Opérateurs de sauvegarde</em>) accordent des droits très étendus sur les contrôleurs de domaine : ils doivent rester vides, et l'on délègue plutôt des droits précis sur des UO (section 6). Les noms de ces groupes intégrés dépendent de la langue d'installation du premier contrôleur.</p>
<h3>Créer et remplir les groupes</h3>
<pre><code class="lang-powershell">$grp = 'OU=Groupes,DC=ad,DC=durand-transports,DC=example'

# Groupes globaux : les personnes, par service
foreach ($s in 'Direction', 'Comptabilite', 'Exploitation', 'Commercial', 'Informatique', 'Grenoble', 'Helpdesk') {
    New-ADGroup -Name "GG_$s" -GroupScope Global -GroupCategory Security -Path $grp
}

# Groupes domaine local : les droits sur les partages
New-ADGroup -Name 'DL_Partage-Compta_RW' -GroupScope DomainLocal -GroupCategory Security -Path $grp &#96;
    -Description 'Modification sur D:&#92;Partages&#92;Compta (SRV-FIC01)'
New-ADGroup -Name 'DL_Partage-Compta_R' -GroupScope DomainLocal -GroupCategory Security -Path $grp &#96;
    -Description 'Lecture sur D:&#92;Partages&#92;Compta (SRV-FIC01)'

# Les membres
Add-ADGroupMember -Identity 'GG_Comptabilite' -Members 'j.martin'
Add-ADGroupMember -Identity 'GG_Exploitation' -Members 's.bernard'
Add-ADGroupMember -Identity 'GG_Grenoble' -Members 's.bernard'
Add-ADGroupMember -Identity 'GG_Commercial' -Members 'l.petit'

Get-ADGroupMember -Identity 'GG_Comptabilite' | Select-Object Name, SamAccountName
Get-ADPrincipalGroupMembership -Identity 's.bernard' | Select-Object Name</code></pre>
<p>Renseignez toujours la <strong>description</strong> d'un groupe domaine local avec la ressource et le niveau de droit qu'il représente : dans trois ans, c'est ce qui permettra de répondre à la question « à quoi sert ce groupe ? ». Pour un membre imbriqué, <code>Get-ADGroupMember -Recursive</code> affiche les utilisateurs finaux à travers les groupes.</p>

<h2>5. La méthode AGDLP</h2>
<h3>Le principe</h3>
<p>AGDLP se lit comme une chaîne : les <strong>A</strong>ccounts (comptes) sont placés dans des groupes <strong>G</strong>lobaux, eux-mêmes membres de groupes <strong>D</strong>omaine <strong>L</strong>ocal, qui reçoivent les <strong>P</strong>ermissions sur la ressource. Chaque type de groupe a un sens unique : le groupe global répond à la question « qui sont ces personnes ? » (les comptables), le groupe domaine local à la question « quel droit sur quelle ressource ? » (modifier le dossier Compta).</p>
<figure class="schema">
  <svg viewBox="0 0 640 250" role="img" aria-label="Chaîne AGDLP appliquée au partage de la comptabilité">
    <rect class="s-accent" x="10" y="40" width="130" height="150" rx="10"/>
    <text class="s-title" x="75" y="66" text-anchor="middle">A : comptes</text>
    <text class="s-small" x="75" y="96" text-anchor="middle">j.martin</text>
    <text class="s-small" x="75" y="116" text-anchor="middle">nouvelle comptable</text>
    <text class="s-small" x="75" y="136" text-anchor="middle">stagiaire compta</text>
    <rect class="s-warm" x="170" y="70" width="140" height="90" rx="10"/>
    <text class="s-title" x="240" y="100" text-anchor="middle">G : global</text>
    <text class="s-small" x="240" y="124" text-anchor="middle">GG_Comptabilite</text>
    <text class="s-small" x="240" y="142" text-anchor="middle">qui ?</text>
    <rect class="s-warm" x="340" y="70" width="150" height="90" rx="10"/>
    <text class="s-title" x="415" y="100" text-anchor="middle">DL : domaine local</text>
    <text class="s-small" x="415" y="124" text-anchor="middle">DL_Partage-Compta_RW</text>
    <text class="s-small" x="415" y="142" text-anchor="middle">quel droit ?</text>
    <rect class="s-ok" x="520" y="60" width="110" height="110" rx="10"/>
    <text class="s-title" x="575" y="90" text-anchor="middle">P</text>
    <text class="s-small" x="575" y="114" text-anchor="middle">NTFS Modifier</text>
    <text class="s-small" x="575" y="132" text-anchor="middle">D:&#92;Partages</text>
    <text class="s-small" x="575" y="150" text-anchor="middle">&#92;Compta</text>
    <path class="s-line-accent" d="M140 115 H170 M310 115 H340 M490 115 H520"/>
    <text class="s-small" x="155" y="215">membre de</text>
    <text class="s-small" x="300" y="215">membre de</text>
    <text class="s-small" x="455" y="215">reçoit le droit</text>
    <text class="s-small" x="320" y="240" text-anchor="middle">Arrivée d'une comptable : un seul geste, l'ajout à GG_Comptabilite</text>
  </svg>
  <figcaption>AGDLP appliquée au dossier de la comptabilité sur SRV-FIC01. Les droits NTFS ne mentionnent jamais un utilisateur ni un groupe global : uniquement des groupes domaine local, dont le nom décrit la ressource et le niveau d'accès.</figcaption>
</figure>
<h3>La mise en œuvre</h3>
<p>Il reste à relier les maillons : le groupe global dans le groupe domaine local, puis le groupe domaine local dans la liste de contrôle d'accès du dossier. Le dossier <code>D:&#92;Partages&#92;Compta</code> existe sur <code>SRV-FIC01</code> depuis m09-c06 ; la syntaxe d'<code>icacls</code> et les niveaux de droits NTFS ont été étudiés en m02-c02.</p>
<pre><code class="lang-powershell"># 1. G dans DL : les comptables modifient, la direction lit
Add-ADGroupMember -Identity 'DL_Partage-Compta_RW' -Members 'GG_Comptabilite'
Add-ADGroupMember -Identity 'DL_Partage-Compta_R' -Members 'GG_Direction'

# 2. DL reçoit la permission NTFS, sur SRV-FIC01
Invoke-Command -ComputerName 'SRV-FIC01' -ScriptBlock {
    icacls 'D:&#92;Partages&#92;Compta' /grant 'DURAND&#92;DL_Partage-Compta_RW:(OI)(CI)M'
    icacls 'D:&#92;Partages&#92;Compta' /grant 'DURAND&#92;DL_Partage-Compta_R:(OI)(CI)RX'
}</code></pre>
<p>À partir de là, l'administration quotidienne se résume à gérer l'appartenance aux groupes globaux. Une nouvelle comptable arrive : on l'ajoute à <code>GG_Comptabilite</code>, elle obtient d'un coup tous les accès des comptables (dossier Compta, application de paie, imprimante du service), sans toucher à aucune liste de contrôle d'accès. Un comptable change de service : on change ses groupes globaux. Un auditeur demande qui peut modifier le dossier Compta : la réponse est dans <code>Get-ADGroupMember DL_Partage-Compta_RW -Recursive</code>.</p>
<div class="callout info"><strong>Prise en compte des changements de groupes</strong><p>L'appartenance aux groupes est inscrite dans le ticket Kerberos à l'ouverture de session (m10-c02). Un utilisateur ajouté à un groupe n'en bénéficie donc qu'après une nouvelle ouverture de session, ou après <code>klist purge</code> pour les tickets de service. C'est la réponse à la question classique « je vous ai ajouté au groupe, pourquoi n'avez-vous toujours pas accès ? ».</p></div>
<h3>Les variantes</h3>
<p>Dans une forêt de plusieurs domaines, on insère un groupe universel : <strong>AGUDLP</strong>. Les groupes globaux de chaque domaine entrent dans un groupe universel, lui-même membre des groupes domaine local des ressources. Dans un domaine unique comme celui de Transports Durand, AGDLP suffit. On rencontre aussi la variante simplifiée AGP, où le groupe global reçoit directement les droits : elle fonctionne dans un petit domaine, mais elle mélange « qui » et « quel droit », et l'on perd la lisibilité dès que les ressources se multiplient.</p>
<div class="callout cas"><strong>Cas réel</strong><p>Un audit de sécurité dans une société de transport frigorifique révèle que le dossier de la paie est accessible à 37 comptes, dont 21 attribués nominativement au fil des années, parmi lesquels trois anciens salariés et un stagiaire de 2019. Personne ne sait plus pourquoi chaque droit a été donné. La remise en ordre a pris trois semaines : création de groupes domaine local par dossier sensible, validation avec chaque responsable de service de la liste des personnes autorisées, puis suppression de tous les droits nominatifs. Depuis, la règle est inscrite dans la charte d'administration : aucun compte utilisateur n'apparaît jamais directement dans une liste de contrôle d'accès.</p></div>

<h2>6. Déléguer l'administration</h2>
<p>Les techniciens du helpdesk ont besoin de réinitialiser des mots de passe et de déverrouiller des comptes ; ils n'ont pas besoin d'être <em>Admins du domaine</em>. La <strong>délégation</strong> accorde des droits précis sur une UO, hérités par les objets qu'elle contient. Dans <code>dsa.msc</code>, clic droit sur l'UO <code>Siege</code>, <em>Délégation de contrôle</em> : l'assistant demande le groupe bénéficiaire (<code>GG_Helpdesk</code>) et la tâche, par exemple <em>Réinitialiser les mots de passe utilisateur et forcer le changement de mot de passe lors de la prochaine ouverture de session</em>. On répète l'opération sur l'UO <code>Grenoble</code>.</p>
<p>L'équivalent en ligne de commande utilise <code>dsacls</code>, qui modifie les listes de contrôle d'accès des objets de l'annuaire :</p>
<pre><code class="lang-cmd">dsacls "OU=Siege,DC=ad,DC=durand-transports,DC=example" /I:S /G "DURAND&#92;GG_Helpdesk:CA;Reset Password;user"
dsacls "OU=Siege,DC=ad,DC=durand-transports,DC=example" /I:S /G "DURAND&#92;GG_Helpdesk:RPWP;pwdLastSet;user"
dsacls "OU=Siege,DC=ad,DC=durand-transports,DC=example" /I:S /G "DURAND&#92;GG_Helpdesk:RPWP;lockoutTime;user"</code></pre>
<p>La première ligne donne le droit étendu (<code>CA</code>, <em>control access</em>) de réinitialisation du mot de passe sur les objets utilisateur ; la deuxième permet de lire et d'écrire <code>pwdLastSet</code>, ce qui autorise à forcer le changement à la prochaine connexion ; la troisième permet d'écrire <code>lockoutTime</code>, donc de déverrouiller. L'option <code>/I:S</code> applique ces droits aux objets enfants seulement. De la même manière, on délègue à <code>GG_Informatique</code> la création d'objets ordinateur dans les UO <code>Postes</code>, ce qui remplace le quota de jonction ramené à zéro en m10-c03.</p>
<div class="callout tip"><strong>Contrôler une délégation</strong><p>Une délégation se vérifie dans l'onglet <em>Sécurité</em>, bouton <em>Avancé</em>, de l'UO (fonctionnalités avancées activées) ou avec <code>dsacls "OU=Siege,DC=ad,DC=durand-transports,DC=example"</code>, qui liste toutes les entrées. Testez toujours avec un compte du groupe délégué : il doit pouvoir réinitialiser le mot de passe de <code>j.martin</code>, mais pas celui de <code>adm.dupont</code>, rangé dans une autre UO.</p></div>

<h2>7. Les comptes de service</h2>
<p>Une application ou une tâche planifiée a souvent besoin d'un compte du domaine. La mauvaise pratique répandue consiste à créer un compte utilisateur ordinaire, avec un mot de passe qui n'expire jamais, noté dans un fichier, et qui finit par être membre des <em>Admins du domaine</em> « parce que ça ne marchait pas ». Ce mot de passe n'est jamais changé et constitue une cible de choix.</p>
<p>Active Directory propose les <strong>comptes de service gérés de groupe</strong> (gMSA, <em>group Managed Service Accounts</em>) : le mot de passe, long et aléatoire, est généré et changé automatiquement par les contrôleurs de domaine (tous les 30 jours par défaut), et seuls les ordinateurs autorisés peuvent le récupérer. Personne ne le connaît. Prenons la tâche planifiée de purge des fichiers temporaires de <code>SRV-FIC01</code>, qui doit s'exécuter avec le compte <code>DURAND&#92;gMSA-Purge$</code> :</p>
<pre><code class="lang-powershell"># Une seule fois par forêt : la clé racine KDS (délai de réplication de 10 heures)
Add-KdsRootKey -EffectiveImmediately

# Création du gMSA, utilisable uniquement par SRV-FIC01
New-ADServiceAccount -Name 'gMSA-Purge' &#96;
    -DNSHostName 'gMSA-Purge.ad.durand-transports.example' &#96;
    -PrincipalsAllowedToRetrieveManagedPassword 'SRV-FIC01$' &#96;
    -Path 'OU=Comptes-Service,OU=Administration,DC=ad,DC=durand-transports,DC=example'

# Sur SRV-FIC01 (module ActiveDirectory installé)
Install-ADServiceAccount -Identity 'gMSA-Purge'
Test-ADServiceAccount -Identity 'gMSA-Purge'</code></pre>
<p>Le paramètre <code>-EffectiveImmediately</code> rend la clé utilisable seulement après un délai de dix heures, laissé à la réplication entre contrôleurs. En laboratoire, on contourne ce délai en datant la clé dans le passé (<code>-EffectiveTime ((Get-Date).AddHours(-10))</code>), ce qu'il ne faut pas faire en production. <code>Test-ADServiceAccount</code> renvoie <code>True</code> quand le serveur peut récupérer le mot de passe. Le compte s'utilise ensuite dans une tâche planifiée ou un service en saisissant son nom suivi de <code>$</code>, sans mot de passe. Windows Server 2025 introduit en outre les comptes de service gérés délégués (dMSA), destinés à remplacer progressivement d'anciens comptes de service classiques ; leur usage dépasse le cadre de ce chapitre.</p>

<h2>Conclusion</h2>
<p>Vous disposez maintenant d'un annuaire organisé : une arborescence d'UO pensée pour la délégation et les stratégies de groupe, des comptes créés selon des conventions documentées, un cycle de vie qui désactive avant de supprimer, des groupes construits selon AGDLP, une délégation qui évite de multiplier les administrateurs, et un compte de service dont personne ne connaît le mot de passe. Au chapitre m10-c05, vous utiliserez ces UO pour appliquer des stratégies de groupe : lecteurs réseau, sécurité des postes, membres des groupes locaux d'administration.</p>
`,
  resume: [
    "Une UO sert à déléguer et à lier des GPO, jamais à donner des droits ; séparer utilisateurs, ordinateurs, serveurs et comptes privilégiés ; rester peu profond.",
    "dsa.msc reste la console de référence ; le Centre d'administration (dsac.msc) affiche la commande PowerShell de chaque action.",
    "Conventions documentées : p.nom pour le login, suffixe UPN public ajouté avec Set-ADForest -UPNSuffixes, préfixe adm. pour les comptes d'administration.",
    "New-ADUser exige -AccountPassword et -Enabled $true pour un compte actif ; -ChangePasswordAtLogon $true impose le choix du mot de passe par l'utilisateur.",
    "Création en masse : Import-Csv puis New-ADUser dans une boucle, avec contrôle d'existence par Get-ADUser -Filter.",
    "Helpdesk : Search-ADAccount -LockedOut, Unlock-ADAccount, Set-ADAccountPassword -Reset, toujours après vérification de l'identité.",
    "Départ : désactiver, tracer, retirer les groupes, déplacer dans Desactives, supprimer plus tard ; Search-ADAccount -AccountInactive repère les oublis.",
    "Groupe global = des personnes d'un même domaine ; domaine local = un droit sur une ressource du domaine ; universel = forêt multi-domaines.",
    "AGDLP : comptes dans des groupes globaux, membres de groupes domaine local, qui seuls reçoivent les permissions NTFS.",
    "Un changement de groupe n'est effectif qu'après une nouvelle ouverture de session ou klist purge.",
    "La délégation de contrôle (assistant ou dsacls) donne au helpdesk le droit de réinitialiser les mots de passe sur une UO sans en faire un administrateur du domaine.",
    "Les gMSA ont un mot de passe géré par les DC ; Add-KdsRootKey une fois par forêt, New-ADServiceAccount, Install-ADServiceAccount sur le serveur autorisé."
  ],
  glossaire: [
    { terme: "sAMAccountName", definition: "Nom d'ouverture de session court, utilisé sous la forme DURAND\\j.martin." },
    { terme: "userPrincipalName (UPN)", definition: "Nom d'ouverture de session au format adresse électronique, par exemple j.martin@durand-transports.example." },
    { terme: "Suffixe UPN", definition: "Partie après le @ d'un UPN ; des suffixes supplémentaires peuvent être déclarés dans la forêt." },
    { terme: "Compte désactivé", definition: "Compte conservé avec son SID et ses attributs mais ne permettant plus aucune ouverture de session." },
    { terme: "Groupe de sécurité", definition: "Groupe doté d'un SID, utilisable dans les listes de contrôle d'accès." },
    { terme: "Groupe de distribution", definition: "Groupe sans SID, utilisé uniquement comme liste de diffusion de messagerie." },
    { terme: "Groupe global", definition: "Groupe dont les membres viennent du même domaine, utilisé pour regrouper des personnes par fonction." },
    { terme: "Groupe domaine local", definition: "Groupe utilisable uniquement dans son domaine, pouvant contenir des membres de toute la forêt, utilisé pour représenter un droit sur une ressource." },
    { terme: "Groupe universel", definition: "Groupe utilisable dans toute la forêt, pouvant contenir des comptes et groupes de tous ses domaines ; son appartenance est stockée dans le catalogue global." },
    { terme: "AGDLP", definition: "Méthode d'attribution des droits : comptes dans des groupes globaux, eux-mêmes dans des groupes domaine local qui reçoivent les permissions." },
    { terme: "Délégation de contrôle", definition: "Attribution de droits précis sur une UO à un groupe, par exemple réinitialiser les mots de passe, sans droits d'administration du domaine." },
    { terme: "dsacls", definition: "Outil en ligne de commande qui affiche et modifie les listes de contrôle d'accès des objets de l'annuaire." },
    { terme: "lastLogonTimestamp", definition: "Attribut répliqué indiquant approximativement la dernière ouverture de session, avec un retard possible d'une quinzaine de jours." },
    { terme: "gMSA", definition: "Group Managed Service Account : compte de service dont le mot de passe est généré et renouvelé automatiquement par les contrôleurs de domaine." },
    { terme: "Clé racine KDS", definition: "Clé créée une fois par forêt avec Add-KdsRootKey, nécessaire au calcul des mots de passe des gMSA." }
  ],
  videos: [
    { type: "chaine", titre: "IT-Connect", detail: "Articles et vidéos en français sur la gestion des utilisateurs et des groupes Active Directory, la délégation et les gMSA." },
    { type: "recherche", titre: "méthode AGDLP Active Directory groupes globaux domaine local", detail: "Explication de la chaîne comptes, groupes globaux, groupes domaine local, permissions, avec un exemple de dossier partagé." },
    { type: "recherche", titre: "PowerShell New-ADUser créer utilisateurs CSV Active Directory", detail: "Création de comptes en masse à partir d'un fichier CSV et bonnes pratiques de script." },
    { type: "recherche", titre: "délégation de contrôle Active Directory réinitialiser mot de passe helpdesk", detail: "Mise en place d'une délégation sur une UO pour l'équipe d'assistance." },
    { type: "recherche", titre: "gMSA compte de service géré Active Directory tutoriel", detail: "Création de la clé KDS, d'un gMSA et utilisation dans une tâche planifiée." }
  ]
});

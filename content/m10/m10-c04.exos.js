COURSE.registerExos({
  id: "m10-c04",
  exercices: [
    {
      titre: "Choisir l'étendue des groupes et repérer les écarts à AGDLP",
      niveau: 1,
      enonce: `
<p><strong>Partie A.</strong> Pour chaque besoin de Transports Durand (domaine unique), indiquez le type et l'étendue du groupe à créer, et proposez un nom conforme à la convention.</p>
<ol>
  <li>Réunir les cinq personnes de la comptabilité.</li>
  <li>Représenter le droit de lecture sur le dossier <code>D:&#92;Partages&#92;Compta</code> de SRV-FIC01.</li>
  <li>Envoyer un courriel à tous les commerciaux, sans donner aucun droit.</li>
  <li>Réunir les techniciens qui réinitialisent les mots de passe.</li>
</ol>
<p><strong>Partie B.</strong> Un prestataire a laissé la configuration suivante sur le dossier <code>D:&#92;Partages&#92;Direction</code>. Relevez chaque écart à la méthode AGDLP et proposez la correction.</p>
<pre class="schema">Liste de contrôle d'accès de D:&#92;Partages&#92;Direction
  DURAND&#92;GG_Direction          Modification
  DURAND&#92;l.petit               Lecture        (ajouté pour un dossier de 2024)
Groupe DURAND&#92;DL_Partage-Direction_RW : créé, sans membre, absent de la liste
Membres de GG_Direction : 2 comptes de direction + DL_Partage-Compta_R
Demande du prestataire : « donner les droits à l'UO Direction, ce sera plus simple »</pre>`,
      correction: `
<p><strong>Partie A.</strong></p>
<ol>
  <li>Groupe de <strong>sécurité global</strong> : il regroupe des personnes du même domaine par fonction. <code>GG_Comptabilite</code>.</li>
  <li>Groupe de <strong>sécurité domaine local</strong> : il représente un droit sur une ressource du domaine. <code>DL_Partage-Compta_R</code>, avec une description qui cite le dossier et le niveau de droit.</li>
  <li>Groupe de <strong>distribution</strong> : sans SID, il ne sert qu'aux listes de diffusion de la messagerie et ne peut recevoir aucun droit. Le nom suit la convention de la messagerie de l'entreprise.</li>
  <li>Groupe de <strong>sécurité global</strong> <code>GG_Helpdesk</code>, qui recevra la délégation sur les UO.</li>
</ol>
<p><strong>Partie B.</strong> Écarts :</p>
<ul>
  <li><code>GG_Direction</code> reçoit directement la permission : c'est la variante AGP, qui mélange « qui » et « quel droit ». Correction : placer <code>GG_Direction</code> dans <code>DL_Partage-Direction_RW</code>, donner la permission à ce seul groupe domaine local.</li>
  <li><code>l.petit</code> figure nominativement dans la liste : c'est exactement la dérive du cas réel du cours (droits nominatifs dont on oublie la raison). Correction : supprimer l'entrée ; si un accès en lecture se justifie encore, créer un groupe domaine local de lecture et y placer le groupe global adéquat, après validation par la direction.</li>
  <li>Un groupe domaine local (<code>DL_Partage-Compta_R</code>) est membre d'un groupe global : c'est le sens inverse de la chaîne, et c'est d'ailleurs refusé par les règles d'imbrication, un groupe global ne pouvant contenir que des comptes et groupes globaux du même domaine. Correction : le retirer.</li>
  <li>« Donner les droits à l'UO » est impossible : une UO n'est pas un groupe de sécurité, elle sert à déléguer et à lier des stratégies de groupe.</li>
</ul>
<p>Configuration cible : la liste de contrôle d'accès ne contient que <code>DL_Partage-Direction_RW</code> (Modification) et les entrées système ; <code>GG_Direction</code> est membre de <code>DL_Partage-Direction_RW</code>.</p>`
    },
    {
      titre: "Traiter les demandes du helpdesk",
      niveau: 1,
      enonce: `
<p>Écrivez les commandes PowerShell correspondant à chaque ticket du matin, et indiquez ce que vous faites avant d'exécuter celles qui touchent à un mot de passe.</p>
<ol>
  <li>Sandrine Bernard (<code>s.bernard</code>) appelle de Grenoble : « mon compte est bloqué ». Vous voulez d'abord voir la liste de tous les comptes verrouillés, puis débloquer le sien.</li>
  <li>Lucas Petit (<code>l.petit</code>) a oublié son mot de passe au retour de congés.</li>
  <li>Un intérimaire arrive à l'exploitation pour trois mois ; son compte <code>t.roux</code> est déjà créé et doit cesser de fonctionner automatiquement le 31 mars 2027 au soir.</li>
  <li>Le compte de Sandrine se verrouille de nouveau trois fois dans la journée, alors qu'elle affirme taper le bon mot de passe. Quelle est la cause la plus probable, et où cherche-t-on l'origine ?</li>
</ol>`,
      correction: `
<ol>
  <li>
<pre><code class="lang-powershell">Search-ADAccount -LockedOut -UsersOnly | Format-Table Name, SamAccountName
Unlock-ADAccount -Identity 's.bernard'</code></pre>
  </li>
  <li>Avant toute réinitialisation : <strong>vérifier l'identité</strong> selon la procédure (rappel sur le numéro professionnel connu, validation par le responsable ou question convenue) et tracer la demande dans le ticket. Une réinitialisation sur simple appel est la porte d'entrée favorite de l'ingénierie sociale. Ensuite :
<pre><code class="lang-powershell">Set-ADAccountPassword -Identity 'l.petit' -Reset -NewPassword (Read-Host -AsSecureString -Prompt 'Nouveau mot de passe')
Set-ADUser -Identity 'l.petit' -ChangePasswordAtLogon $true</code></pre>
  Le changement imposé à la prochaine ouverture de session garantit que le technicien ne connaît pas durablement le mot de passe de l'utilisateur.</li>
  <li>
<pre><code class="lang-powershell">Set-ADAccountExpiration -Identity 't.roux' -DateTime '2027-04-01'</code></pre>
  Le compte expire à la date et l'heure indiquées : avec <code>'2027-04-01'</code> (minuit), il fonctionne toute la journée du 31 mars. La console <code>dsa.msc</code> présente le même réglage sous la forme « fin de journée le 31/03/2027 ». C'est plus fiable qu'un rappel dans un agenda.</li>
  <li>Un verrouillage répété a presque toujours une cause technique : un <strong>ancien mot de passe enregistré</strong> quelque part (téléphone qui interroge la messagerie, lecteur réseau mappé avec des identifiants, tâche planifiée) qui fait des tentatives échouées à sa place. L'origine se trouve dans les journaux de sécurité de l'<strong>émulateur PDC</strong>, événement <strong>4740</strong>, qui indique la machine d'où viennent les tentatives (technique détaillée en m10-c07).</li>
</ol>`
    },
    {
      titre: "Corriger un script de création en masse",
      niveau: 2,
      enonce: `
<p>Un collègue a écrit ce script pour créer les arrivées du mois à partir de <code>C:&#92;Admin&#92;arrivees.csv</code>. Le fichier, saisi par les ressources humaines, contient la colonne <code>Service</code> avec les valeurs <code>Comptabilité</code> et <code>Exploitation</code>, avec accent.</p>
<pre><code class="lang-powershell">$dom = 'DC=ad,DC=durand-transports,DC=example'
$mdp = Read-Host -AsSecureString -Prompt 'Mot de passe initial commun'
Import-Csv -Path 'C:&#92;Admin&#92;arrivees.csv' -Delimiter ';' | ForEach-Object {
    $ou = "OU=Utilisateurs,OU=$($_.Service),OU=Siege,$dom"
    if (Get-ADUser -Identity $_.Login) {
        Write-Warning "$($_.Login) existe déjà"
        return
    }
    New-ADUser -Name "$($_.Prenom) $($_.Nom)" -SamAccountName $_.Login -Path $ou -AccountPassword $mdp
}</code></pre>
<ol>
  <li>Relevez au moins cinq défauts, en précisant pour chacun la conséquence lors de l'exécution.</li>
  <li>Une nouvelle salariée s'appelle Julie Martin et le login <code>j.martin</code> est déjà pris : quel login lui attribuez-vous selon la convention ?</li>
  <li>Réécrivez la boucle corrigée.</li>
</ol>`,
      correction: `
<ol>
  <li>Défauts :
    <ul>
      <li><code>Get-ADUser -Identity</code> <strong>déclenche une erreur</strong> quand le compte n'existe pas : pour chaque nouvel arrivant, le test produit une erreur au lieu de renvoyer « rien ». On utilise <code>Get-ADUser -Filter "SamAccountName -eq '...'"</code>, qui renvoie simplement un résultat vide.</li>
      <li>Pas de <code>-Encoding UTF8</code> : sans lui, le fichier risque d'être mal décodé et les accents corrompus (« ComptabilitÃ© »).</li>
      <li>Le service <code>Comptabilité</code>, avec accent, produit <code>OU=Comptabilité</code>, alors que l'UO s'appelle <code>Comptabilite</code> : l'UO cible n'existe pas et la création échoue. Il faut une table de correspondance, ou un fichier préparé avec les noms exacts des UO.</li>
      <li>Aucun traitement du site : les arrivants de Grenoble seraient placés au siège (l'UO cible doit être <code>OU=Utilisateurs,OU=Grenoble</code>).</li>
      <li>Pas de <code>-Enabled $true</code> : le compte est créé <strong>désactivé</strong>.</li>
      <li>Pas de <code>-ChangePasswordAtLogon $true</code> : le mot de passe commun resterait en usage, connu de l'administrateur.</li>
      <li>Attributs absents (<code>-GivenName</code>, <code>-Surname</code>, <code>-DisplayName</code>, <code>-UserPrincipalName</code> avec le suffixe public, <code>-Department</code>, <code>-Title</code>, <code>-Office</code>) : annuaire incomplet, UPN inutilisable pour Microsoft 365.</li>
      <li>Aucune trace de ce qui a été créé (<code>Write-Output</code>).</li>
    </ul>
  </li>
  <li>Selon la convention, homonyme : deux lettres du prénom, soit <code>ju.martin</code>, et l'UPN <code>ju.martin@durand-transports.example</code>.</li>
  <li>
<pre><code class="lang-powershell">$dom = 'DC=ad,DC=durand-transports,DC=example'
$mdp = Read-Host -AsSecureString -Prompt 'Mot de passe initial commun'
$uoService = @{ 'Comptabilité' = 'Comptabilite'; 'Comptabilite' = 'Comptabilite'; 'Exploitation' = 'Exploitation'; 'Commercial' = 'Commercial'; 'Direction' = 'Direction'; 'Informatique' = 'Informatique' }

Import-Csv -Path 'C:&#92;Admin&#92;arrivees.csv' -Delimiter ';' -Encoding UTF8 | ForEach-Object {
    if ($_.Site -eq 'Grenoble') { $ou = "OU=Utilisateurs,OU=Grenoble,$dom" }
    else { $ou = "OU=Utilisateurs,OU=$($uoService[$_.Service]),OU=Siege,$dom" }

    if (Get-ADUser -Filter "SamAccountName -eq '$($_.Login)'") {
        Write-Warning "$($_.Login) existe déjà : compte ignoré"
        return
    }
    New-ADUser -Name "$($_.Prenom) $($_.Nom)" -GivenName $_.Prenom -Surname $_.Nom -DisplayName "$($_.Prenom) $($_.Nom)" -SamAccountName $_.Login -UserPrincipalName "$($_.Login)@durand-transports.example" -Department $_.Service -Title $_.Fonction -Office $_.Site -Path $ou -AccountPassword $mdp -ChangePasswordAtLogon $true -Enabled $true
    Write-Output "Créé : $($_.Login) dans $ou"
}</code></pre>
  Dans <code>ForEach-Object</code>, <code>return</code> passe à la ligne suivante du fichier. Le mot de passe commun n'est acceptable que parce que le changement est imposé et que chaque compte est ouvert le jour de l'arrivée. Une table de hachage PowerShell ne distingue pas la casse des clés, mais distingue bien <code>Comptabilité</code> de <code>Comptabilite</code> : d'où les deux entrées.</li>
</ol>`
    },
    {
      titre: "Gérer une mobilité et un départ",
      niveau: 2,
      enonce: `
<p>Deux événements le même jour :</p>
<ul>
  <li>Lucas Petit (<code>l.petit</code>) quitte le service Commercial pour l'Exploitation, au siège.</li>
  <li>Un comptable, <code>p.garnier</code>, quitte l'entreprise ce soir (ticket 4188). Son responsable demandera peut-être l'accès à ses fichiers dans les semaines à venir.</li>
</ul>
<ol>
  <li>Écrivez les commandes de la mobilité de Lucas Petit : UO, groupes, attributs. Expliquez pourquoi il faut retirer les anciens groupes et pas seulement ajouter les nouveaux.</li>
  <li>Écrivez la procédure de départ de <code>p.garnier</code> et justifiez chaque étape. Pourquoi ne supprime-t-on pas le compte ce soir ?</li>
  <li>Écrivez la commande du rapport mensuel des comptes actifs inutilisés depuis 90 jours. Un responsable vous demande d'utiliser ce rapport pour savoir qui s'est connecté ce matin : que répondez-vous ?</li>
</ol>`,
      correction: `
<ol>
  <li>
<pre><code class="lang-powershell">$dom = 'DC=ad,DC=durand-transports,DC=example'
$u = Get-ADUser -Identity 'l.petit'
Remove-ADGroupMember -Identity 'GG_Commercial' -Members $u -Confirm:$false
Add-ADGroupMember -Identity 'GG_Exploitation' -Members $u
Set-ADUser -Identity $u -Department 'Exploitation' -Title 'Exploitant'
Move-ADObject -Identity $u.DistinguishedName -TargetPath "OU=Utilisateurs,OU=Exploitation,OU=Siege,$dom"
Get-ADPrincipalGroupMembership -Identity 'l.petit' | Select-Object Name</code></pre>
  Grâce à AGDLP, les droits suivent les groupes globaux : l'ajout à <code>GG_Exploitation</code> donne tous les accès de l'exploitation, sans toucher aux listes de contrôle d'accès. Si l'on oublie de retirer <code>GG_Commercial</code>, Lucas cumule les deux profils : il garde l'accès au fichier clients, ce qu'un audit relèverait comme une accumulation de droits. Le déplacement d'UO lui applique les stratégies de groupe de l'exploitation. Il ne bénéficie des nouveaux groupes qu'après une nouvelle ouverture de session.</li>
  <li>
<pre><code class="lang-powershell">$u = Get-ADUser -Identity 'p.garnier' -Properties MemberOf
Disable-ADAccount -Identity $u
Set-ADUser -Identity $u -Description "Désactivé le $(Get-Date -Format 'yyyy-MM-dd'), ticket 4188"
$u.MemberOf | ForEach-Object { Remove-ADGroupMember -Identity $_ -Members $u -Confirm:$false }
Move-ADObject -Identity $u.DistinguishedName -TargetPath 'OU=Desactives,DC=ad,DC=durand-transports,DC=example'</code></pre>
  <strong>Désactiver</strong> coupe immédiatement toute ouverture de session ; la <strong>description</strong> trace la date et le ticket ; le <strong>retrait des groupes</strong> supprime tous les accès accordés par AGDLP, même si le compte était réactivé par erreur ; le <strong>déplacement</strong> dans <code>Desactives</code> sépare les partants des actifs. On ne supprime pas : la suppression détruit le SID, et avec lui toute possibilité de restaurer les accès si le départ est annulé ou si un dossier doit être récupéré. La suppression interviendra après 90 jours, une fois les données archivées. Le cas réel du cours rappelle que le vrai risque est l'absence de lien entre les ressources humaines et l'annuaire : la procédure doit être déclenchée par le formulaire de sortie.</li>
  <li>
<pre><code class="lang-powershell">Search-ADAccount -AccountInactive -TimeSpan 90.00:00:00 -UsersOnly | Where-Object Enabled | Format-Table Name, SamAccountName, LastLogonDate</code></pre>
  Cette recherche s'appuie sur <code>lastLogonTimestamp</code>, volontairement répliqué avec un retard pouvant atteindre une quinzaine de jours : il convient pour repérer un compte inutilisé depuis trois mois, pas pour savoir qui s'est connecté ce matin. Pour cette question, il faut consulter les journaux d'événements des contrôleurs.</li>
</ol>`
    },
    {
      titre: "Construire les droits des partages de SRV-FIC01 selon AGDLP",
      niveau: 3,
      enonce: `
<p>SRV-FIC01 héberge quatre dossiers sous <code>D:&#92;Partages</code>. La direction fixe les règles suivantes :</p>
<table>
  <thead><tr><th>Dossier</th><th>Qui modifie</th><th>Qui lit seulement</th></tr></thead>
  <tbody>
    <tr><td>Compta</td><td>Comptabilité</td><td>Direction</td></tr>
    <tr><td>Direction</td><td>Direction</td><td>personne d'autre</td></tr>
    <tr><td>Exploitation</td><td>Exploitation (siège et Grenoble)</td><td>personne d'autre</td></tr>
    <tr><td>Commun</td><td>tous les services</td><td>personne d'autre</td></tr>
  </tbody>
</table>
<p>Les groupes globaux <code>GG_Direction</code>, <code>GG_Comptabilite</code>, <code>GG_Exploitation</code>, <code>GG_Commercial</code>, <code>GG_Informatique</code> et <code>GG_Grenoble</code> existent. Sandrine Bernard est membre de <code>GG_Exploitation</code> et de <code>GG_Grenoble</code>.</p>
<ol>
  <li>Dressez la liste des groupes domaine local nécessaires, avec leur description, et le tableau des appartenances G dans DL.</li>
  <li>Écrivez le script PowerShell qui crée ces groupes dans <code>OU=Groupes</code>, réalise les imbrications et pose les permissions NTFS sur SRV-FIC01.</li>
  <li>Une nouvelle comptable arrive. Combien de listes de contrôle d'accès modifiez-vous ? Quelle commande répond à l'auditeur qui demande qui peut modifier le dossier Compta ?</li>
  <li>Faut-il placer <code>GG_Grenoble</code> dans <code>DL_Partage-Exploitation_RW</code> pour que Sandrine accède au dossier Exploitation ? Justifiez.</li>
</ol>`,
      correction: `
<ol>
  <li>Un groupe domaine local par couple ressource et niveau de droit réellement utilisé :
<table>
  <thead><tr><th>Groupe domaine local</th><th>Description</th><th>Membres (groupes globaux)</th></tr></thead>
  <tbody>
    <tr><td>DL_Partage-Compta_RW</td><td>Modification sur D:&#92;Partages&#92;Compta (SRV-FIC01)</td><td>GG_Comptabilite</td></tr>
    <tr><td>DL_Partage-Compta_R</td><td>Lecture sur D:&#92;Partages&#92;Compta (SRV-FIC01)</td><td>GG_Direction</td></tr>
    <tr><td>DL_Partage-Direction_RW</td><td>Modification sur D:&#92;Partages&#92;Direction (SRV-FIC01)</td><td>GG_Direction</td></tr>
    <tr><td>DL_Partage-Exploitation_RW</td><td>Modification sur D:&#92;Partages&#92;Exploitation (SRV-FIC01)</td><td>GG_Exploitation</td></tr>
    <tr><td>DL_Partage-Commun_RW</td><td>Modification sur D:&#92;Partages&#92;Commun (SRV-FIC01)</td><td>GG_Direction, GG_Comptabilite, GG_Exploitation, GG_Commercial, GG_Informatique</td></tr>
  </tbody>
</table>
  On ne crée pas de groupe de lecture pour Direction, Exploitation et Commun : aucun besoin ne le justifie aujourd'hui.</li>
  <li>
<pre><code class="lang-powershell">$grp = 'OU=Groupes,DC=ad,DC=durand-transports,DC=example'
$droits = @(
    @{ Nom = 'DL_Partage-Compta_RW';       Dossier = 'Compta';       Niveau = 'Modification'; Membres = 'GG_Comptabilite' }
    @{ Nom = 'DL_Partage-Compta_R';        Dossier = 'Compta';       Niveau = 'Lecture';      Membres = 'GG_Direction' }
    @{ Nom = 'DL_Partage-Direction_RW';    Dossier = 'Direction';    Niveau = 'Modification'; Membres = 'GG_Direction' }
    @{ Nom = 'DL_Partage-Exploitation_RW'; Dossier = 'Exploitation'; Niveau = 'Modification'; Membres = 'GG_Exploitation' }
    @{ Nom = 'DL_Partage-Commun_RW';       Dossier = 'Commun';       Niveau = 'Modification'; Membres = 'GG_Direction', 'GG_Comptabilite', 'GG_Exploitation', 'GG_Commercial', 'GG_Informatique' }
)
foreach ($d in $droits) {
    New-ADGroup -Name $d.Nom -GroupScope DomainLocal -GroupCategory Security -Path $grp -Description "$($d.Niveau) sur D:&#92;Partages&#92;$($d.Dossier) (SRV-FIC01)"
    Add-ADGroupMember -Identity $d.Nom -Members $d.Membres
}

Invoke-Command -ComputerName 'SRV-FIC01' -ScriptBlock {
    icacls 'D:&#92;Partages&#92;Compta' /grant 'DURAND&#92;DL_Partage-Compta_RW:(OI)(CI)M'
    icacls 'D:&#92;Partages&#92;Compta' /grant 'DURAND&#92;DL_Partage-Compta_R:(OI)(CI)RX'
    icacls 'D:&#92;Partages&#92;Direction' /grant 'DURAND&#92;DL_Partage-Direction_RW:(OI)(CI)M'
    icacls 'D:&#92;Partages&#92;Exploitation' /grant 'DURAND&#92;DL_Partage-Exploitation_RW:(OI)(CI)M'
    icacls 'D:&#92;Partages&#92;Commun' /grant 'DURAND&#92;DL_Partage-Commun_RW:(OI)(CI)M'
}</code></pre>
  <code>(OI)(CI)</code> propage la permission aux fichiers et sous-dossiers ; <code>M</code> donne Modification, <code>RX</code> Lecture et exécution (m02-c02). Il faudra aussi retirer les entrées héritées trop larges (par exemple <em>Utilisateurs</em> du serveur), ce que traite le chapitre m10-c06 avec la création des partages.</li>
  <li><strong>Aucune.</strong> On ajoute la comptable à <code>GG_Comptabilite</code> : elle obtient d'un coup la modification sur Compta et sur Commun. Pour l'auditeur : <code>Get-ADGroupMember -Identity 'DL_Partage-Compta_RW' -Recursive</code>, qui liste les utilisateurs finaux à travers les groupes imbriqués.</li>
  <li><strong>Non.</strong> Sandrine est déjà membre de <code>GG_Exploitation</code>, qui donne l'accès. Ajouter <code>GG_Grenoble</code> donnerait l'accès au dossier Exploitation à <strong>tous</strong> les salariés de l'agence, quel que soit leur service. <code>GG_Grenoble</code> regroupe des personnes par site : il sert, par exemple, à cibler une ressource propre à l'agence, pas à remplacer un groupe de service.</li>
</ol>`
    },
    {
      titre: "Déléguer au helpdesk et remplacer un compte de service",
      niveau: 3,
      enonce: `
<p>Deux constats lors d'un audit interne :</p>
<ul>
  <li>Les deux techniciens du helpdesk sont membres d'<em>Admins du domaine</em> « pour pouvoir réinitialiser les mots de passe ».</li>
  <li>La tâche planifiée de purge des fichiers temporaires de SRV-FIC01 s'exécute avec un compte utilisateur <code>svc.purge</code>, membre d'<em>Admins du domaine</em>, dont le mot de passe n'expire jamais et figure dans un fichier texte sur le bureau du serveur.</li>
</ul>
<ol>
  <li>Expliquez le risque de chaque situation.</li>
  <li>Décrivez la délégation à mettre en place pour le helpdesk (groupe, UO, tâche), la façon de la vérifier, et le test qui prouve qu'elle est bien limitée.</li>
  <li>Écrivez les commandes qui remplacent <code>svc.purge</code> par le gMSA <code>gMSA-Purge</code>, utilisable uniquement par SRV-FIC01, et indiquez sur quelle machine chacune s'exécute.</li>
  <li>Comment la tâche planifiée référence-t-elle ce compte ? Que faites-vous ensuite de <code>svc.purge</code> ?</li>
</ol>`,
      correction: `
<ol>
  <li><em>Admins du domaine</em> donne tous les droits sur tout le domaine : la session d'un technicien, ou un mot de passe volé par hameçonnage, livre l'annuaire entier, alors que le besoin se limite à réinitialiser des mots de passe et déverrouiller des comptes. Le compte <code>svc.purge</code> cumule les défauts de la mauvaise pratique décrite dans le cours : mot de passe jamais changé, écrit dans un fichier lisible, privilèges maximaux. Quiconque lit ce fichier devient administrateur du domaine.</li>
  <li>Retirer les techniciens d'<em>Admins du domaine</em>, les placer dans <code>GG_Helpdesk</code>. Dans <code>dsa.msc</code>, clic droit sur l'UO <code>Siege</code>, <em>Délégation de contrôle</em>, groupe <code>GG_Helpdesk</code>, tâche <em>Réinitialiser les mots de passe utilisateur et forcer le changement de mot de passe lors de la prochaine ouverture de session</em> ; même opération sur l'UO <code>Grenoble</code>. Le déverrouillage nécessite en plus l'écriture de l'attribut <code>lockoutTime</code> (tâche personnalisée de l'assistant, ou <code>dsacls</code>). Vérification : onglet <em>Sécurité</em>, <em>Avancé</em> de l'UO (fonctionnalités avancées activées), ou <code>dsacls "OU=Siege,DC=ad,DC=durand-transports,DC=example"</code>. Test avec un compte du groupe : il doit réussir à réinitialiser le mot de passe de <code>j.martin</code> et <strong>échouer</strong> sur <code>adm.dupont</code>, rangé dans <code>OU=Comptes-Admin,OU=Administration</code>, hors de la délégation.</li>
  <li>
<pre><code class="lang-powershell"># Sur un contrôleur de domaine, une seule fois par forêt (10 heures de délai de réplication)
Add-KdsRootKey -EffectiveImmediately

# Sur un contrôleur de domaine : le gMSA, utilisable par le seul SRV-FIC01
New-ADServiceAccount -Name 'gMSA-Purge' -DNSHostName 'gMSA-Purge.ad.durand-transports.example' -PrincipalsAllowedToRetrieveManagedPassword 'SRV-FIC01$' -Path 'OU=Comptes-Service,OU=Administration,DC=ad,DC=durand-transports,DC=example'

# Sur SRV-FIC01, avec le module ActiveDirectory installé
Install-ADServiceAccount -Identity 'gMSA-Purge'
Test-ADServiceAccount -Identity 'gMSA-Purge'</code></pre>
  <code>Test-ADServiceAccount</code> doit renvoyer <code>True</code>. En production, on attend réellement les dix heures de <code>-EffectiveImmediately</code> ; seul un laboratoire date la clé dans le passé. On ne donne au gMSA que les droits nécessaires à la purge (sur le dossier concerné), jamais l'appartenance à <em>Admins du domaine</em>.</li>
  <li>La tâche est configurée pour s'exécuter avec <code>DURAND&#92;gMSA-Purge$</code> (nom suivi de <code>$</code>), <strong>sans mot de passe</strong> : SRV-FIC01 le récupère auprès des contrôleurs, qui le changent automatiquement tous les 30 jours par défaut. Après validation de la tâche : retirer <code>svc.purge</code> d'<em>Admins du domaine</em>, le désactiver avec une description qui cite le ticket, effacer le fichier texte, puis supprimer le compte au terme de la procédure. Le mot de passe ayant été exposé, aucune réutilisation n'est envisageable.</li>
</ol>`
    }
  ],
  quiz: {
    seuil: 70,
    questions: [
      { q: "Selon le cours, quelles sont les deux seules bonnes raisons de créer une unité d'organisation ?", choix: ["Reproduire l'organigramme et donner des droits sur les dossiers", "Déléguer l'administration et lier des stratégies de groupe", "Créer des listes de diffusion et regrouper les imprimantes", "Isoler la sécurité et accélérer la réplication"], bonne: 1, explication: "Une UO sert à déléguer et à lier des GPO. Elle ne donne aucun droit sur un dossier, ne sert pas à reproduire l'organigramme, et ce n'est pas une frontière de sécurité (la forêt l'est)." },
      { q: "Un compte créé par New-ADUser avec -AccountPassword mais sans -Enabled $true est :", choix: ["actif, avec un mot de passe à changer", "désactivé", "supprimé à la première réplication", "verrouillé jusqu'à l'intervention du helpdesk"], bonne: 1, explication: "Sans -Enabled $true, le compte est créé désactivé, comme il le serait sans -AccountPassword. On ajoute en général -ChangePasswordAtLogon $true pour que l'utilisateur choisisse son mot de passe." },
      { q: "Dans un script de création en masse, pourquoi teste-t-on l'existence d'un compte avec Get-ADUser -Filter plutôt qu'avec Get-ADUser -Identity ?", choix: ["-Filter interroge le catalogue global, ce qui évite de manquer un compte créé sur l'autre contrôleur et pas encore répliqué","-Identity ne fonctionne qu'avec le SID", "-Identity déclenche une erreur quand le compte n'existe pas, alors que -Filter renvoie simplement un résultat vide", "-Filter vérifie aussi le mot de passe"], bonne: 2, explication: "Get-ADUser -Identity produit une erreur pour un compte absent, ce qui perturbe le test ; -Filter \"SamAccountName -eq '...'\" renvoie rien, que le if interprète comme faux. -Identity accepte aussi le nom de compte, le DN ou le GUID." },
      { q: "Un collaborateur appelle : il a oublié son mot de passe et demande une réinitialisation immédiate. Que faites-vous en premier ?", choix: ["Vérifier son identité selon la procédure de l'entreprise et tracer la demande", "Réinitialiser le mot de passe et le lui dicter", "Déverrouiller son compte avec Unlock-ADAccount", "Lui demander son ancien mot de passe pour vérifier"], bonne: 0, explication: "La réinitialisation sur simple appel est la porte d'entrée favorite de l'ingénierie sociale. On vérifie l'identité (rappel sur le numéro professionnel connu, validation par le responsable, question convenue), puis on réinitialise en imposant le changement à la prochaine ouverture de session." },
      { q: "Le compte d'une commerciale se verrouille plusieurs fois par jour alors qu'elle tape le bon mot de passe. Quelle est la cause la plus probable ?", choix: ["Une attaque par force brute venue d'Internet", "Une stratégie de mot de passe trop complexe", "Un défaut de réplication entre SRV-DC01 et SRV-DC02, qui ne connaissent pas encore le même mot de passe pour ce compte","Un ancien mot de passe enregistré dans un appareil ou un service qui retente la connexion"], bonne: 3, explication: "Un verrouillage répété a presque toujours une cause technique : téléphone qui interroge la messagerie, lecteur réseau mappé avec des identifiants, tâche planifiée. L'origine se trouve dans l'événement 4740 du journal de sécurité de l'émulateur PDC." },
      { q: "Un salarié quitte l'entreprise ce soir. Que fait-on de son compte ?", choix: ["On le supprime immédiatement, après avoir exporté ses attributs, pour libérer la licence et réduire la surface d'attaque","On change seulement son mot de passe", "On le désactive, on trace, on retire ses groupes et on le déplace ; la suppression vient plus tard", "On le laisse actif jusqu'à la fin du préavis légal"], bonne: 2, explication: "La suppression détruit le SID et tout moyen de restaurer les accès si un dossier doit être récupéré. On désactive d'abord ; Transports Durand supprime après 90 jours, une fois les données archivées." },
      { q: "Pourquoi le rapport Search-ADAccount -AccountInactive ne permet-il pas de savoir qui s'est connecté ce matin ?", choix: ["Il ne lit que les comptes désactivés", "Il s'appuie sur un attribut répliqué avec un retard pouvant atteindre une quinzaine de jours", "Il ne fonctionne que sur l'émulateur PDC, seul contrôleur à recevoir toutes les ouvertures de session du domaine","Il ne prend en compte que les ouvertures de session à distance"], bonne: 1, explication: "lastLogonTimestamp est volontairement répliqué avec retard pour ne pas surcharger la réplication : il convient pour repérer un compte inutilisé depuis des semaines, pas pour une information du jour." },
      { q: "Quel groupe représente, selon AGDLP, le droit de modifier le dossier Compta ?", choix: ["GG_Comptabilite, groupe global", "Un groupe universel", "L'UO Comptabilite", "DL_Partage-Compta_RW, groupe domaine local"], bonne: 3, explication: "Le groupe global répond à « qui ? » (les comptables) ; le groupe domaine local à « quel droit sur quelle ressource ? ». Seul ce dernier apparaît dans la liste de contrôle d'accès. Une UO ne reçoit jamais de droits." },
      { q: "Quelle imbrication est conforme à AGDLP et aux règles des étendues ?", choix: ["GG_Comptabilite membre de DL_Partage-Compta_RW", "DL_Partage-Compta_RW membre de GG_Comptabilite", "j.martin directement dans la liste de contrôle d'accès du dossier", "GG_Comptabilite membre de l'UO Comptabilite"], bonne: 0, explication: "Les comptes vont dans les groupes globaux, qui vont dans les groupes domaine local. Un groupe global ne peut contenir que des comptes et groupes globaux de son domaine, donc pas un groupe domaine local. Une UO n'a pas de membres." },
      { q: "Une nouvelle comptable arrive. Avec AGDLP en place, quelle opération lui donne tous les accès des comptables ?", choix: ["Modifier la liste de contrôle d'accès de chaque dossier de la comptabilité", "La déplacer dans l'UO Groupes", "L'ajouter à GG_Comptabilite", "L'ajouter à DL_Partage-Compta_RW et à DL_Partage-Commun_RW"], bonne: 2, explication: "Un seul geste : l'ajout au groupe global. Elle hérite des droits de tous les groupes domaine local dont GG_Comptabilite est membre, sans toucher aux listes de contrôle d'accès. L'ajouter directement aux DL contournerait la méthode." },
      { q: "Dans quel cas utilise-t-on la variante AGUDLP ?", choix: ["Dans une forêt de plusieurs domaines, pour regrouper des groupes globaux de différents domaines", "Dès que l'entreprise a deux sites Active Directory reliés par un lien de sites, comme Lyon et Grenoble","Pour les dossiers en lecture seule", "Quand les utilisateurs sont synchronisés vers Entra ID"], bonne: 0, explication: "Le groupe universel, utilisable dans toute la forêt, regroupe les groupes globaux de plusieurs domaines. Dans un domaine unique comme celui de Transports Durand, même avec deux sites, AGDLP suffit." },
      { q: "Le helpdesk doit réinitialiser les mots de passe des utilisateurs du siège. Quelle solution respecte le moindre privilège ?", choix: ["Ajouter GG_Helpdesk à Admins du domaine", "Ajouter GG_Helpdesk au groupe Opérateurs de compte", "Donner à GG_Helpdesk le contrôle total sur la racine du domaine", "Déléguer à GG_Helpdesk la réinitialisation des mots de passe sur l'UO Siege"], bonne: 3, explication: "La délégation de contrôle donne un droit précis sur une UO, hérité par ses objets. Admins du domaine et le contrôle total donnent tout ; les groupes d'opérateurs accordent des droits très étendus sur les contrôleurs et doivent rester vides." },
      { q: "Quel est l'intérêt principal d'un compte de service géré de groupe (gMSA) ?", choix: ["Il n'a besoin d'aucun droit sur les ressources", "Son mot de passe, changé par les contrôleurs, n'est connu de personne", "Il peut ouvrir une session interactive sur tous les serveurs", "Il remplace la clé racine KDS"], bonne: 1, explication: "Personne ne connaît le mot de passe d'un gMSA : il est changé tous les 30 jours par défaut et réservé aux machines listées dans PrincipalsAllowedToRetrieveManagedPassword. La clé racine KDS est un prérequis, créée une fois par forêt." },
      { q: "Ajouté ce matin au groupe GG_Exploitation, Lucas Petit, dont la session est ouverte depuis hier, n'accède pas au dossier Exploitation. Que lui conseillez-vous ?", choix: ["D'attendre la réplication inter-sites", "De fermer puis rouvrir sa session", "De changer son mot de passe", "De redémarrer SRV-FIC01"], bonne: 1, explication: "L'appartenance aux groupes est inscrite dans le ticket Kerberos délivré à l'ouverture de session. Une nouvelle ouverture de session, ou klist purge pour les tickets de service, prend en compte le nouveau groupe." }
    ]
  },
  tp: {
    titre: "Peupler l'annuaire et appliquer AGDLP sur SRV-FIC01",
    duree: "3 h 30",
    objectif: "Préparer le serveur membre SRV-FIC01, compléter l'arborescence d'UO, créer les comptes de test par CSV, construire les groupes et les droits NTFS selon AGDLP, déléguer la réinitialisation des mots de passe au helpdesk, traiter un départ et créer un gMSA.",
    materiel: [
      "SRV-DC01, SRV-DC02 et PC-SIE-012 du TP de m10-c03 (domaine ad.durand-transports.example opérationnel)",
      "Une nouvelle VM SRV-FIC01 sous Windows Server 2025 Standard Evaluation (Expérience de bureau) : 2 processeurs, 3 Go de RAM, disque système de 60 Go et second disque de données de 20 Go, réseau interne LAB",
      "Le compte DURAND\\adm.dupont créé en m10-c03"
    ],
    etapes: [
      { titre: "Installer et joindre SRV-FIC01", html: `
<p>Installez <code>SRV-FIC01</code> comme en m10-c01, puis, en PowerShell administrateur :</p>
<pre><code class="lang-powershell">New-NetIPAddress -InterfaceAlias 'Ethernet' -IPAddress 10.10.10.20 -PrefixLength 24 -DefaultGateway 10.10.10.254
Set-DnsClientServerAddress -InterfaceAlias 'Ethernet' -ServerAddresses 10.10.10.10, 10.10.10.11
Set-TimeZone -Id 'Romance Standard Time'
Add-Computer -DomainName 'ad.durand-transports.example' -NewName 'SRV-FIC01' -OUPath 'OU=Serveurs,DC=ad,DC=durand-transports,DC=example' -Credential 'DURAND&#92;adm.dupont' -Restart</code></pre>
<p>Après le redémarrage, ouvrez une session avec <code>DURAND&#92;adm.dupont</code> et préparez le disque de données en <code>D:</code> :</p>
<pre><code class="lang-powershell">Get-Disk
Get-Disk | Where-Object PartitionStyle -eq 'RAW' | Initialize-Disk -PartitionStyle GPT -PassThru | New-Partition -DriveLetter D -UseMaximumSize | Format-Volume -FileSystem NTFS -NewFileSystemLabel 'Donnees'
foreach ($d in 'Compta', 'Commun', 'Direction', 'Exploitation') { New-Item -ItemType Directory -Path "D:&#92;Partages&#92;$d" }</code></pre>` },
      { titre: "Compléter l'arborescence des UO", html: `
<p>Sur <code>SRV-DC01</code>, exécutez la boucle de la section 1 du cours (UO de service avec leur sous-UO <code>Utilisateurs</code>, UO <code>Utilisateurs</code> de Grenoble, <code>Groupes</code>, <code>Comptes-Service</code>, <code>Desactives</code>), puis contrôlez :</p>
<pre><code class="lang-powershell">Get-ADOrganizationalUnit -Filter * | Sort-Object DistinguishedName | Format-Table Name, DistinguishedName
Get-ADOrganizationalUnit -Filter 'Name -eq "Desactives"' -Properties ProtectedFromAccidentalDeletion | Select-Object Name, ProtectedFromAccidentalDeletion</code></pre>
<p>Ouvrez <code>dsa.msc</code>, activez <em>Affichage</em>, <em>Fonctionnalités avancées</em>, et repérez l'option de protection contre la suppression dans l'onglet <em>Objet</em> d'une UO.</p>` },
      { titre: "Créer les comptes de test à partir d'un CSV", html: `
<p>Déclarez le suffixe UPN public :</p>
<pre><code class="lang-powershell">Set-ADForest -Identity 'ad.durand-transports.example' -UPNSuffixes @{ Add = 'durand-transports.example' }
(Get-ADForest).UPNSuffixes</code></pre>
<p>Avec le Bloc-notes, créez <code>C:&#92;Admin&#92;arrivees.csv</code> (encodage UTF-8) contenant l'en-tête et les trois lignes du cours (Julien Martin, Sandrine Bernard, Lucas Petit), plus une quatrième ligne pour un technicien fictif : <code>Theo;Roux;t.roux;Informatique;Siege;Technicien helpdesk</code>. Exécutez le script de création en masse du cours, puis relancez-le une seconde fois : les quatre comptes doivent être signalés comme existants, sans erreur.</p>
<pre><code class="lang-powershell">Get-ADUser -Filter * -SearchBase 'OU=Siege,DC=ad,DC=durand-transports,DC=example' -Properties Department, Office | Format-Table SamAccountName, Department, Office, DistinguishedName
Get-ADUser -Identity 's.bernard' | Select-Object DistinguishedName, UserPrincipalName, Enabled</code></pre>` },
      { titre: "Créer les groupes et les imbrications", html: `
<p>Créez les groupes globaux du cours (<code>GG_Direction</code> à <code>GG_Helpdesk</code>), puis les cinq groupes domaine local de l'exercice 5, avec leur description et leurs membres (vous pouvez reprendre le script de la correction). Ajoutez les comptes :</p>
<pre><code class="lang-powershell">Add-ADGroupMember -Identity 'GG_Comptabilite' -Members 'j.martin'
Add-ADGroupMember -Identity 'GG_Exploitation' -Members 's.bernard'
Add-ADGroupMember -Identity 'GG_Grenoble' -Members 's.bernard'
Add-ADGroupMember -Identity 'GG_Commercial' -Members 'l.petit'
Add-ADGroupMember -Identity 'GG_Informatique' -Members 't.roux'
Add-ADGroupMember -Identity 'GG_Helpdesk' -Members 't.roux'
Get-ADGroupMember -Identity 'DL_Partage-Commun_RW' -Recursive | Select-Object SamAccountName</code></pre>
<p>La dernière commande doit lister les quatre utilisateurs de test, à travers les groupes globaux.</p>` },
      { titre: "Poser les permissions NTFS et vérifier l'accès effectif", html: `
<p>Depuis <code>SRV-DC01</code>, appliquez les permissions de l'exercice 5 sur <code>SRV-FIC01</code> par <code>Invoke-Command</code>, puis affichez le résultat :</p>
<pre><code class="lang-powershell">Invoke-Command -ComputerName 'SRV-FIC01' -ScriptBlock { icacls 'D:&#92;Partages&#92;Compta' }</code></pre>
<p>Sur <code>SRV-FIC01</code>, ouvrez les propriétés du dossier <code>D:&#92;Partages&#92;Compta</code>, onglet <em>Sécurité</em>, <em>Avancé</em>, onglet <em>Accès effectif</em>. Sélectionnez successivement <code>j.martin</code>, <code>l.petit</code> et, en tant que groupe, <code>GG_Direction</code>, et relevez le niveau obtenu. Notez les entrées héritées de <code>D:&#92;</code> (par exemple <em>Utilisateurs</em>) qui donnent encore un accès trop large : elles seront traitées en m10-c06.</p>` },
      { titre: "Déléguer la réinitialisation des mots de passe au helpdesk", html: `
<p>Dans <code>dsa.msc</code> sur <code>SRV-DC01</code>, lancez <em>Délégation de contrôle</em> sur l'UO <code>Siege</code> pour <code>GG_Helpdesk</code>, tâche <em>Réinitialiser les mots de passe utilisateur et forcer le changement de mot de passe lors de la prochaine ouverture de session</em>. Recommencez sur l'UO <code>Grenoble</code>. Testez ensuite la délégation sans ouvrir de session, en agissant avec les identifiants de <code>t.roux</code> :</p>
<pre><code class="lang-powershell">$tech = Get-Credential -UserName 'DURAND&#92;t.roux' -Message 'Compte du technicien helpdesk'
$nouveau = Read-Host -AsSecureString -Prompt 'Nouveau mot de passe de test'
Set-ADAccountPassword -Identity 'j.martin' -Reset -NewPassword $nouveau -Credential $tech
Set-ADAccountPassword -Identity 'adm.dupont' -Reset -NewPassword $nouveau -Credential $tech</code></pre>
<p>La première commande doit réussir ; la seconde doit échouer avec un refus d'accès, car <code>adm.dupont</code> est hors des UO déléguées. Relevez le message exact obtenu. Contrôlez enfin les entrées ajoutées avec <code>dsacls "OU=Siege,DC=ad,DC=durand-transports,DC=example"</code> (cherchez <code>GG_Helpdesk</code>).</p>` },
      { titre: "Traiter les opérations courantes et un départ", html: `
<p>Imposez à <code>j.martin</code> le changement de mot de passe, fixez une date d'expiration au compte <code>t.roux</code>, puis appliquez la procédure de départ du cours à <code>l.petit</code> (ticket fictif 4127) :</p>
<pre><code class="lang-powershell">Set-ADUser -Identity 'j.martin' -ChangePasswordAtLogon $true
Set-ADAccountExpiration -Identity 't.roux' -DateTime '2027-04-01'
Search-ADAccount -LockedOut -UsersOnly | Format-Table Name, SamAccountName
$u = Get-ADUser -Identity 'l.petit' -Properties MemberOf
Disable-ADAccount -Identity $u
Set-ADUser -Identity $u -Description "Désactivé le $(Get-Date -Format 'yyyy-MM-dd'), ticket 4127"
$u.MemberOf | ForEach-Object { Remove-ADGroupMember -Identity $_ -Members $u -Confirm:$false }
Move-ADObject -Identity $u.DistinguishedName -TargetPath 'OU=Desactives,DC=ad,DC=durand-transports,DC=example'
Get-ADUser -Identity 'l.petit' -Properties Description, MemberOf | Format-List Enabled, Description, MemberOf, DistinguishedName</code></pre>
<p>Sur <code>PC-SIE-012</code>, ouvrez une session avec <code>DURAND&#92;j.martin</code> : le changement de mot de passe est demandé. Tentez ensuite d'ouvrir une session avec <code>l.petit</code> : notez le message. Pour la suite des TP, réactivez <code>l.petit</code>, replacez-le dans <code>OU=Utilisateurs,OU=Commercial,OU=Siege</code> et dans <code>GG_Commercial</code>.</p>` },
      { titre: "Créer le gMSA de la tâche de purge", html: `
<p>Sur <code>SRV-DC01</code> (laboratoire uniquement : la clé est datée dans le passé pour éviter le délai de dix heures) :</p>
<pre><code class="lang-powershell">Add-KdsRootKey -EffectiveTime ((Get-Date).AddHours(-10))
New-ADServiceAccount -Name 'gMSA-Purge' -DNSHostName 'gMSA-Purge.ad.durand-transports.example' -PrincipalsAllowedToRetrieveManagedPassword 'SRV-FIC01$' -Path 'OU=Comptes-Service,OU=Administration,DC=ad,DC=durand-transports,DC=example'</code></pre>
<p>Sur <code>SRV-FIC01</code> :</p>
<pre><code class="lang-powershell">Install-WindowsFeature -Name RSAT-AD-PowerShell
Install-ADServiceAccount -Identity 'gMSA-Purge'
Test-ADServiceAccount -Identity 'gMSA-Purge'</code></pre>
<p>Le résultat doit être <code>True</code>. Exécutez la même commande <code>Test-ADServiceAccount</code> sur <code>SRV-DC02</code> : elle doit renvoyer <code>False</code>, car ce serveur n'est pas autorisé à récupérer le mot de passe.</p>` }
    ],
    verification: [
      "SRV-FIC01 est membre du domaine, rangé dans OU=Serveurs, avec un volume D: contenant D:\\Partages\\Compta, Commun, Direction et Exploitation",
      "Les quatre comptes de test existent dans leur UO avec un UPN en @durand-transports.example, et une seconde exécution du script ne produit que des avertissements",
      "Get-ADGroupMember DL_Partage-Commun_RW -Recursive liste les utilisateurs de test, et icacls montre uniquement des groupes DL_ ajoutés sur les dossiers",
      "t.roux réinitialise le mot de passe de j.martin mais reçoit un refus d'accès pour adm.dupont",
      "l.petit a été désactivé, tracé, retiré de ses groupes et déplacé dans Desactives, puis rétabli pour la suite",
      "Test-ADServiceAccount gMSA-Purge renvoie True sur SRV-FIC01 et False sur SRV-DC02"
    ],
    pourAllerPlusLoin: `
<p>Ouvrez le Centre d'administration Active Directory (<code>dsac.msc</code>), créez un utilisateur de test à la souris, puis affichez le volet <em>Historique de Windows PowerShell</em> : comparez la commande générée avec celle que vous auriez écrite. Écrivez ensuite un script de rapport mensuel qui exporte en CSV (séparateur point-virgule, UTF-8) les comptes actifs inutilisés depuis 60 jours, les comptes dont le mot de passe n'expire jamais, et les membres récursifs d'<em>Admins du domaine</em>, en vous appuyant sur <code>Search-ADAccount</code>, <code>Get-ADUser -Filter</code> et <code>Get-ADGroupMember -Recursive</code>.</p>`
  }
});

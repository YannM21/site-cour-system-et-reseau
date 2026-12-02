COURSE.registerProjet({
  module: "m10",
  titre: "Déployer l'annuaire d'une PME de 50 salariés",
  duree: "10 h",
  contexte: `
<p>Transports Durand (50 salariés : 40 au siège de Lyon, 10 à l'agence de Grenoble) fonctionne encore avec des comptes locaux sur chaque poste et un vieux NAS partagé par un mot de passe unique. Un salarié parti l'an dernier a pu se connecter au NAS pendant des mois ; les nouveaux arrivants attendent parfois une semaine leurs accès ; personne ne sait qui peut ouvrir le dossier de la comptabilité. La direction a validé l'achat de l'hôte <code>SRV-HV01</code> et de licences Windows Server 2025 Standard. Le responsable informatique, Paul Dupont, vous confie la mission suivante :</p>
<blockquote><p>« Je veux un annuaire Active Directory complet, construit proprement dès le premier jour et validé en laboratoire avant la production : deux contrôleurs, les sites de Lyon et Grenoble, une arborescence qui permette de déléguer et d'appliquer des stratégies, les comptes créés à partir du fichier des ressources humaines, des droits sur les partages que n'importe quel technicien pourra auditer, un serveur de fichiers avec dossiers personnels et quotas, les stratégies de groupe de base sur les postes, et de quoi surveiller tout cela chaque matin. Le helpdesk doit pouvoir réinitialiser les mots de passe sans être administrateur du domaine. »</p></blockquote>
<h3>Le laboratoire</h3>
<table>
  <thead><tr><th>Machine</th><th>Système</th><th>Adresse (réseau interne LAB)</th><th>Ressources indicatives</th></tr></thead>
  <tbody>
    <tr><td>SRV-DC01</td><td>Windows Server 2025 Standard Evaluation, Expérience de bureau</td><td>10.10.10.10/24</td><td>2 processeurs, 3 à 4 Go, 60 Go</td></tr>
    <tr><td>SRV-DC02</td><td>Windows Server 2025 Standard Evaluation, Server Core</td><td>10.10.10.11/24</td><td>2 processeurs, 2 Go, 60 Go</td></tr>
    <tr><td>SRV-FIC01</td><td>Windows Server 2025 Standard Evaluation, Expérience de bureau</td><td>10.10.10.20/24</td><td>2 processeurs, 3 Go, 60 Go + disque de données 20 Go</td></tr>
    <tr><td>PC-SIE-012</td><td>Windows 11 Entreprise Evaluation</td><td>10.10.10.117/24 (adresse de laboratoire)</td><td>2 processeurs, 4 Go, 64 Go, TPM 2.0 virtuel</td></tr>
    <tr><td>PC-GRE-004</td><td>Windows 11 Entreprise Evaluation</td><td>10.10.10.118/24 (adresse de laboratoire)</td><td>2 processeurs, 4 Go, 64 Go, TPM 2.0 virtuel</td></tr>
  </tbody>
</table>
<p>Simplifications de laboratoire, à rappeler dans votre dossier : le réseau interne <code>LAB</code> n'a ni routeur entre VLAN ni accès Internet. Les deux postes reçoivent donc une adresse fixe dans le réseau des serveurs (en production, <code>PC-SIE-012</code> est client DHCP dans <code>10.10.20.0/24</code>, habituellement <code>10.10.20.117</code>, et <code>PC-GRE-004</code> dans <code>10.20.20.0/24</code>). <code>PC-GRE-004</code> sera rangé dans l'UO de Grenoble ; son rattachement au site <code>GRENOBLE-AGENCE</code> ne pourra pas être observé. Les redirecteurs DNS et la source de temps externe sont configurés mais ne répondent pas.</p>
<h3>Extrait du fichier des ressources humaines</h3>
<p>Le fichier complet compte 50 lignes ; l'extrait suivant, à enregistrer en UTF-8 sous <code>C:&#92;Admin&#92;arrivees.csv</code>, suffit au laboratoire. Les ressources humaines ont accepté d'utiliser, dans la colonne <code>Service</code>, les noms exacts des UO (sans accent) et de choisir le login des homonymes selon la convention.</p>
<pre class="schema">Prenom;Nom;Login;Service;Site;Fonction
Claire;Durand;c.durand;Direction;Siege;Directrice générale
Julien;Martin;j.martin;Comptabilite;Siege;Comptable
Julie;Martin;ju.martin;Comptabilite;Siege;Assistante comptable
Nadia;Girard;n.girard;Comptabilite;Siege;Responsable comptable
Karim;Haddad;k.haddad;Exploitation;Siege;Exploitant
Sandrine;Bernard;s.bernard;Exploitation;Grenoble;Exploitante
Hugo;Lefebvre;h.lefebvre;Exploitation;Grenoble;Chef d'agence
Lucas;Petit;l.petit;Commercial;Siege;Commercial
Emma;Roussel;e.roussel;Commercial;Siege;Commerciale
Theo;Roux;t.roux;Informatique;Siege;Technicien helpdesk
Ines;Fabre;i.fabre;Informatique;Siege;Technicienne helpdesk
Paul;Dupont;p.dupont;Informatique;Siege;Responsable informatique</pre>`,
  cahierDesCharges: [
    "Forêt et domaine uniques ad.durand-transports.example (NetBIOS DURAND), niveau fonctionnel le plus élevé disponible, valeur relevée par « Afficher le script » ; mot de passe DSRM distinct, rangé au coffre-fort.",
    "Deux contrôleurs DNS et catalogues globaux : SRV-DC01 (Expérience de bureau) et SRV-DC02 (Server Core) ; sur chacun, l'autre contrôleur en DNS préféré et 127.0.0.1 en dernier ; redirecteurs 192.0.2.53 et 198.51.100.53 ; zones inverses 10.10.10.0/24, 10.10.20.0/24 et 10.20.20.0/24 intégrées à l'annuaire, mises à jour sécurisées.",
    "Sites LYON-SIEGE (10.10.0.0/16) et GRENOBLE-AGENCE (10.20.0.0/16), lien DEFAULTIPSITELINK à 15 minutes.",
    "Arborescence d'UO du chapitre m10-c04 (Siege et ses services, Grenoble, Serveurs, Groupes, Administration, Desactives) ; nouveaux ordinateurs redirigés vers OU=Postes,OU=Siege ; ms-DS-MachineAccountQuota à 0 et jonction déléguée à GG_Informatique sur les deux UO Postes.",
    "Comptes créés par un script idempotent à partir du CSV : conventions de nommage, suffixe UPN durand-transports.example, attributs renseignés, changement de mot de passe imposé ; compte d'administration distinct adm.dupont pour Paul Dupont.",
    "Groupes globaux GG_ par service, GG_Grenoble et GG_Helpdesk ; groupes domaine local DL_ décrits pour chaque droit ; permissions NTFS uniquement sur des groupes DL_ (AGDLP).",
    "Délégation à GG_Helpdesk de la réinitialisation des mots de passe et du déverrouillage sur les UO Siege et Grenoble, testée positivement et négativement.",
    "SRV-FIC01 : partages Commun, Compta, Direction, Exploitation et Perso$ avec ABE, racine D:\\Partages à héritage coupé, dossiers personnels cloisonnés.",
    "Espace de noms de domaine \\\\ad.durand-transports.example\\Partages hébergé par SRV-FIC01 et SRV-DC01 ; aucun chemin publié aux utilisateurs ne contient le nom d'un serveur, hors Perso$ utilisé par la seule redirection.",
    "FSRM : quota automatique de 2 Go avec alerte à 85 % sur les dossiers personnels, quota souple de 100 Go sur Commun, filtre actif des exécutables et scripts sur Commun ; clichés instantanés sur D:.",
    "GPO : GPO-U-Lecteurs-Reseau (P:, S:, T: par préférences ciblées), GPO-U-Redirection-Dossiers, GPO-C-Postes-Securite (pare-feu, verrouillage à 600 s), GPO-C-Postes-Admins-Locaux (GG_Informatique), GPO-C-PowerShell-Execution (RemoteSigned) ; section inutilisée désactivée ; filtrage conforme à MS16-072.",
    "Maintenance : corbeille Active Directory activée, rôles FSMO documentés et source de temps sur l'émulateur PDC, gMSA-Purge pour la tâche de purge de SRV-FIC01, sauvegarde quotidienne des GPO, contrôle quotidien automatisé de la réplication avec code de sortie."
  ],
  livrables: [
    "Le dossier d'exploitation : fiche de chaque serveur, choix de nommage et de niveau fonctionnel, emplacement du mot de passe DSRM (sans le mot de passe), détenteurs des rôles FSMO, source de temps",
    "Les scripts PowerShell commentés (.ps1 en UTF-8 avec BOM) : création de la forêt (script généré par l'assistant), second contrôleur, post-configuration, comptes, groupes et droits, serveur de fichiers, GPO, contrôle quotidien",
    "Le schéma de l'arborescence d'UO et la matrice AGDLP (groupe global, groupe domaine local, dossier, niveau de droit)",
    "Les rapports HTML des GPO (Get-GPOReport) et le gpresult /h d'un utilisateur de chaque service",
    "Les relevés de vérification : Get-ADDomain, netdom query fsmo, repadmin /replsummary, dcdiag /e /q, Get-DfsnRootTarget, Get-FsrmQuota, icacls des dossiers de premier niveau",
    "La matrice de recette (test, compte utilisé, résultat attendu, résultat obtenu, explication)"
  ],
  etapes: [
    { titre: "Préparer les serveurs et rédiger le dossier de conception", html: `
<p>Installez les trois serveurs et appliquez la configuration de base de m10-c01 (nom, adresse, passerelle <code>10.10.10.254</code>, fuseau, mises à jour si possible). Rédigez la fiche de conception de m10-c02 : noms DNS et NetBIOS, forêt unique, sites et sous-réseaux, UO de premier niveau, suffixe UPN, absence de RODC à Grenoble (justifiée). Choisissez et rangez le mot de passe DSRM.</p>` },
    { titre: "Créer la forêt et ajouter le second contrôleur", html: `
<p>Sur <code>SRV-DC01</code> : test préalable, promotion par l'assistant avec « Afficher le script » conservé, vérifications (services, SYSVOL et NETLOGON, <code>Get-ADDomain</code>, SRV, <code>nltest</code>, <code>dcdiag /q</code>). Sur <code>SRV-DC02</code> : DNS vers <code>10.10.10.10</code>, promotion, puis ordre DNS définitif. Configurez les redirecteurs et les zones inverses, vérifiez <code>repadmin /replsummary</code>.</p>` },
    { titre: "Structurer l'annuaire", html: `
<p>Déclarez les sites et sous-réseaux, créez l'arborescence complète des UO, redirigez les ordinateurs, ramenez le quota de jonction à zéro, ajoutez le suffixe UPN, créez <code>adm.dupont</code>, activez la corbeille. Joignez <code>SRV-FIC01</code> dans <code>OU=Serveurs</code>, <code>PC-SIE-012</code> dans <code>OU=Postes,OU=Siege</code> et <code>PC-GRE-004</code> dans <code>OU=Postes,OU=Grenoble</code>.</p>` },
    { titre: "Créer les comptes, les groupes et les délégations", html: `
<p>Écrivez le script de création des comptes à partir du CSV, exécutez-le deux fois (la seconde ne doit produire que des avertissements). Créez les groupes globaux et domaine local, alimentez les groupes globaux à partir du CSV, imbriquez selon la matrice AGDLP. Déléguez au helpdesk sur <code>Siege</code> et <code>Grenoble</code>, et la création d'ordinateurs à <code>GG_Informatique</code> sur les deux UO <code>Postes</code>. Testez avec <code>t.roux</code>.</p>` },
    { titre: "Mettre en service le serveur de fichiers", html: `
<p>Sur <code>SRV-FIC01</code> : rôles, volume <code>D:</code>, racine <code>D:&#92;Partages</code> à héritage coupé, dossiers et partages des services, dossiers personnels et <code>Perso$</code>, permissions NTFS des groupes <code>DL_</code>. Créez l'espace de noms de domaine sur <code>SRV-FIC01</code> et <code>SRV-DC01</code>, puis les quotas, le filtre de fichiers et les clichés instantanés. Créez le gMSA de purge et testez-le sur <code>SRV-FIC01</code>.</p>` },
    { titre: "Déployer les stratégies de groupe", html: `
<p>Créez le magasin central, puis les cinq GPO du cahier des charges, en commençant par deux postes pilotes. Vérifiez chaque GPO avec <code>gpupdate /force</code> et <code>gpresult</code> sur <code>PC-SIE-012</code> et <code>PC-GRE-004</code>, avec un utilisateur de chaque service.</p>` },
    { titre: "Mettre en place la maintenance", html: `
<p>Documentez les rôles FSMO et la source de temps de l'émulateur PDC. Écrivez le script de contrôle quotidien (code de sortie 0 ou 1) et planifiez-le, ainsi que la sauvegarde quotidienne des GPO. Exécutez <code>dcdiag /e /q</code> et commentez chaque avertissement.</p>` },
    { titre: "Dérouler la recette et rassembler les livrables", html: `
<p>Déroulez la matrice de recette : ouvertures de session de chaque service, lecteurs, accès autorisés et refusés, redirection, quota, filtre, délégation positive et négative, départ d'un salarié, restauration par la corbeille, arrêt d'un contrôleur. Pour chaque résultat, notez l'attendu, l'obtenu et l'explication. Rassemblez les livrables.</p>` }
  ],
  corrige: `
<h3>1. Création de la forêt et des contrôleurs</h3>
<p>Sur <code>SRV-DC01</code> (nom, adresse et fuseau déjà configurés, voir m10-c01) :</p>
<pre><code class="lang-powershell"># Préparation : l'autre contrôleur en préféré, soi-même en dernier
Set-DnsClientServerAddress -InterfaceAlias 'Ethernet' -ServerAddresses 10.10.10.11, 127.0.0.1
Install-WindowsFeature -Name AD-Domain-Services -IncludeManagementTools
$dsrm = Read-Host -AsSecureString -Prompt 'Mot de passe DSRM de SRV-DC01'
Test-ADDSForestInstallation -DomainName 'ad.durand-transports.example' -DomainNetbiosName 'DURAND' -InstallDns -SafeModeAdministratorPassword $dsrm</code></pre>
<p>La promotion elle-même se fait par l'assistant, dont l'écran « Afficher le script » fournit la commande <code>Install-ADDSForest</code> exacte, avec les valeurs de <code>-ForestMode</code> et <code>-DomainMode</code> reconnues par le système : c'est ce script, et non une commande recopiée, qui figure dans le dossier. Après le redémarrage, on vérifie avec <code>Get-Service NTDS, Netlogon, Kdc, DNS, ADWS, DFSR</code>, <code>Get-SmbShare SYSVOL, NETLOGON</code>, <code>Get-ADDomain</code>, <code>nslookup -type=SRV _ldap._tcp.dc._msdcs.ad.durand-transports.example</code>, <code>nltest /dsgetdc:ad.durand-transports.example</code> et <code>dcdiag /q</code>.</p>
<p>Sur <code>SRV-DC02</code>, console Server Core :</p>
<pre><code class="lang-powershell">Set-DnsClientServerAddress -InterfaceAlias 'Ethernet' -ServerAddresses 10.10.10.10
Install-WindowsFeature -Name AD-Domain-Services -IncludeManagementTools
$cred = Get-Credential -UserName 'DURAND&#92;Administrateur' -Message 'Compte du domaine'
$dsrm = Read-Host -AsSecureString -Prompt 'Mot de passe DSRM de SRV-DC02'
Install-ADDSDomainController -DomainName 'ad.durand-transports.example' -Credential $cred -InstallDns -SiteName 'Default-First-Site-Name' -ReplicationSourceDC 'SRV-DC01.ad.durand-transports.example' -SafeModeAdministratorPassword $dsrm
# Après le redémarrage
Set-DnsClientServerAddress -InterfaceAlias 'Ethernet' -ServerAddresses 10.10.10.10, 127.0.0.1
Set-DnsServerForwarder -IPAddress 192.0.2.53, 198.51.100.53</code></pre>
<p>Points de vigilance : avant sa promotion, <code>SRV-DC02</code> ne connaît le domaine que par <code>SRV-DC01</code> ; les redirecteurs sont propres à chaque serveur DNS et ne se répliquent pas ; le mot de passe DSRM est distinct sur chaque contrôleur. En production, les deux contrôleurs seraient idéalement sur deux hôtes physiques.</p>

<h3>2. Post-configuration de l'annuaire</h3>
<p>Script <code>Post-Config-AD.ps1</code>, exécuté une fois sur <code>SRV-DC01</code> :</p>
<pre><code class="lang-powershell">$dom = 'DC=ad,DC=durand-transports,DC=example'

# DNS : redirecteurs et zones inverses intégrées à l'annuaire
Set-DnsServerForwarder -IPAddress 192.0.2.53, 198.51.100.53
foreach ($reseau in '10.10.10.0/24', '10.10.20.0/24', '10.20.20.0/24') {
    Add-DnsServerPrimaryZone -NetworkId $reseau -ReplicationScope 'Domain' -DynamicUpdate 'Secure'
}

# Sites et sous-réseaux
$config = (Get-ADRootDSE).configurationNamingContext
Rename-ADObject -Identity "CN=Default-First-Site-Name,CN=Sites,$config" -NewName 'LYON-SIEGE'
New-ADReplicationSite -Name 'GRENOBLE-AGENCE' -Description 'Agence de Grenoble'
New-ADReplicationSubnet -Name '10.10.0.0/16' -Site 'LYON-SIEGE' -Location 'Lyon, siège'
New-ADReplicationSubnet -Name '10.20.0.0/16' -Site 'GRENOBLE-AGENCE' -Location 'Grenoble, agence'
Set-ADReplicationSiteLink -Identity 'DEFAULTIPSITELINK' -SitesIncluded @{ Add = 'GRENOBLE-AGENCE' } -ReplicationFrequencyInMinutes 15

# Arborescence des UO
foreach ($uo in 'Siege', 'Grenoble', 'Serveurs', 'Groupes', 'Administration', 'Desactives') {
    New-ADOrganizationalUnit -Name $uo -Path $dom
}
foreach ($service in 'Direction', 'Comptabilite', 'Exploitation', 'Commercial', 'Informatique') {
    New-ADOrganizationalUnit -Name $service -Path "OU=Siege,$dom"
    New-ADOrganizationalUnit -Name 'Utilisateurs' -Path "OU=$service,OU=Siege,$dom"
}
New-ADOrganizationalUnit -Name 'Postes' -Path "OU=Siege,$dom"
New-ADOrganizationalUnit -Name 'Utilisateurs' -Path "OU=Grenoble,$dom"
New-ADOrganizationalUnit -Name 'Postes' -Path "OU=Grenoble,$dom"
New-ADOrganizationalUnit -Name 'Comptes-Admin' -Path "OU=Administration,$dom"
New-ADOrganizationalUnit -Name 'Comptes-Service' -Path "OU=Administration,$dom"

# Accueil des ordinateurs et quota de jonction
redircmp "OU=Postes,OU=Siege,$dom"
Set-ADDomain -Identity 'ad.durand-transports.example' -Replace @{ 'ms-DS-MachineAccountQuota' = 0 }

# Suffixe UPN public, compte d'administration nominatif, corbeille
Set-ADForest -Identity 'ad.durand-transports.example' -UPNSuffixes @{ Add = 'durand-transports.example' }
New-ADUser -Name 'Admin Dupont' -SamAccountName 'adm.dupont' -UserPrincipalName 'adm.dupont@ad.durand-transports.example' -Path "OU=Comptes-Admin,OU=Administration,$dom" -AccountPassword (Read-Host -AsSecureString -Prompt 'Mot de passe de adm.dupont') -Enabled $true
Add-ADGroupMember -Identity 'Admins du domaine' -Members 'adm.dupont'
Enable-ADOptionalFeature -Identity 'Recycle Bin Feature' -Scope ForestOrConfigurationSet -Target 'ad.durand-transports.example'</code></pre>
<p>Commentaires : l'UO <code>Postes</code> est créée sous <code>Siege</code> séparément des UO de service, car utilisateurs et ordinateurs reçoivent des GPO différentes ; la corbeille est activée avant toute création de compte, puisqu'elle ne couvre que les suppressions postérieures ; <code>adm.dupont</code> est le seul compte de l'équipe dans <em>Admins du domaine</em> (sur un système anglais : <em>Domain Admins</em>). Les postes et <code>SRV-FIC01</code> sont joints avec <code>Add-Computer -DomainName 'ad.durand-transports.example' -OUPath '…' -Credential 'DURAND&#92;adm.dupont' -Restart</code> dans Windows PowerShell 5.1.</p>

<h3>3. Comptes et groupes</h3>
<p>Script <code>Comptes-Groupes.ps1</code>, idempotent : il peut être relancé sans erreur à chaque nouvel envoi des ressources humaines.</p>
<pre><code class="lang-powershell">$dom = 'DC=ad,DC=durand-transports,DC=example'
$grp = "OU=Groupes,$dom"
$mdp = Read-Host -AsSecureString -Prompt 'Mot de passe initial commun'

# Groupes globaux (personnes) et domaine local (droits), créés s'ils n'existent pas
foreach ($s in 'Direction', 'Comptabilite', 'Exploitation', 'Commercial', 'Informatique', 'Grenoble', 'Helpdesk') {
    if (-not (Get-ADGroup -Filter "Name -eq 'GG_$s'")) {
        New-ADGroup -Name "GG_$s" -GroupScope Global -GroupCategory Security -Path $grp
    }
}
$droits = @(
    @{ Nom = 'DL_Partage-Compta_RW';       Dossier = 'Compta';       Niveau = 'Modification'; Membres = 'GG_Comptabilite' }
    @{ Nom = 'DL_Partage-Compta_R';        Dossier = 'Compta';       Niveau = 'Lecture';      Membres = 'GG_Direction' }
    @{ Nom = 'DL_Partage-Direction_RW';    Dossier = 'Direction';    Niveau = 'Modification'; Membres = 'GG_Direction' }
    @{ Nom = 'DL_Partage-Exploitation_RW'; Dossier = 'Exploitation'; Niveau = 'Modification'; Membres = 'GG_Exploitation' }
    @{ Nom = 'DL_Partage-Commun_RW';       Dossier = 'Commun';       Niveau = 'Modification'; Membres = 'GG_Direction', 'GG_Comptabilite', 'GG_Exploitation', 'GG_Commercial', 'GG_Informatique' }
)
foreach ($d in $droits) {
    if (-not (Get-ADGroup -Filter "Name -eq '$($d.Nom)'")) {
        New-ADGroup -Name $d.Nom -GroupScope DomainLocal -GroupCategory Security -Path $grp -Description "$($d.Niveau) sur D:&#92;Partages&#92;$($d.Dossier) (SRV-FIC01)"
    }
    Add-ADGroupMember -Identity $d.Nom -Members $d.Membres
}

# Comptes à partir du fichier des ressources humaines
Import-Csv -Path 'C:&#92;Admin&#92;arrivees.csv' -Delimiter ';' -Encoding UTF8 | ForEach-Object {
    if ($_.Site -eq 'Grenoble') { $ou = "OU=Utilisateurs,OU=Grenoble,$dom" }
    else { $ou = "OU=Utilisateurs,OU=$($_.Service),OU=Siege,$dom" }

    if (Get-ADUser -Filter "SamAccountName -eq '$($_.Login)'") {
        Write-Warning "$($_.Login) existe déjà : compte ignoré"
        return
    }
    New-ADUser -Name "$($_.Prenom) $($_.Nom)" -GivenName $_.Prenom -Surname $_.Nom -DisplayName "$($_.Prenom) $($_.Nom)" -SamAccountName $_.Login -UserPrincipalName "$($_.Login)@durand-transports.example" -Department $_.Service -Title $_.Fonction -Office $_.Site -Company 'Transports Durand' -Path $ou -AccountPassword $mdp -ChangePasswordAtLogon $true -Enabled $true
    Add-ADGroupMember -Identity "GG_$($_.Service)" -Members $_.Login
    if ($_.Site -eq 'Grenoble') { Add-ADGroupMember -Identity 'GG_Grenoble' -Members $_.Login }
    Write-Output "Créé : $($_.Login) dans $ou"
}
Add-ADGroupMember -Identity 'GG_Helpdesk' -Members 't.roux', 'i.fabre'</code></pre>
<p>Commentaires : <code>Get-ADUser -Filter</code> et <code>Get-ADGroup -Filter</code> renvoient un résultat vide au lieu d'une erreur quand l'objet n'existe pas, ce qui rend le script rejouable ; <code>Add-ADGroupMember</code> n'échoue pas sur un membre déjà présent ; le mot de passe commun n'est acceptable que parce que le changement est imposé et que chaque compte est ouvert le jour de l'arrivée. Sandrine Bernard et Hugo Lefebvre sont dans <code>GG_Exploitation</code> (droits du service) et dans <code>GG_Grenoble</code> (ciblages propres à l'agence) : <code>GG_Grenoble</code> ne reçoit aucun droit sur le dossier Exploitation. Paul Dupont dispose de deux comptes : <code>p.dupont</code> pour la messagerie et la bureautique, <code>adm.dupont</code> pour l'administration.</p>
<p><strong>Délégations.</strong> Dans <code>dsa.msc</code>, <em>Délégation de contrôle</em> sur <code>OU=Siege</code> puis <code>OU=Grenoble</code> pour <code>GG_Helpdesk</code>, tâche « Réinitialiser les mots de passe utilisateur et forcer le changement de mot de passe lors de la prochaine ouverture de session », complétée pour le déverrouillage par l'écriture de <code>lockoutTime</code> (ligne <code>dsacls</code> du cours m10-c04). Sur les deux UO <code>Postes</code>, délégation personnalisée à <code>GG_Informatique</code> : création et suppression d'objets ordinateur, et contrôle total sur ces objets, ce qui remplace le quota de jonction. Test attendu : avec les identifiants de <code>t.roux</code>, <code>Set-ADAccountPassword -Identity 'j.martin' -Reset … -Credential $tech</code> réussit, le même appel sur <code>adm.dupont</code> est refusé.</p>

<h3>4. Serveur de fichiers</h3>
<p>Script <code>Serveur-Fichiers.ps1</code>, exécuté sur <code>SRV-FIC01</code> (volume <code>D:</code> déjà formaté) :</p>
<pre><code class="lang-powershell">Install-WindowsFeature -Name FS-FileServer, FS-Resource-Manager, FS-DFS-Namespace, FS-DFS-Replication -IncludeManagementTools
$racine = 'D:&#92;Partages'
New-Item -Path $racine -ItemType Directory -Force | Out-Null
icacls $racine /inheritance:r /grant:r 'DURAND&#92;Admins du domaine:(OI)(CI)F' '*S-1-5-18:(OI)(CI)F'

# Dossiers et partages des services : droits NTFS sur les seuls groupes DL_
$acl = @{
    'Commun'       = @('DL_Partage-Commun_RW:(OI)(CI)M')
    'Compta'       = @('DL_Partage-Compta_RW:(OI)(CI)M', 'DL_Partage-Compta_R:(OI)(CI)RX')
    'Direction'    = @('DL_Partage-Direction_RW:(OI)(CI)M')
    'Exploitation' = @('DL_Partage-Exploitation_RW:(OI)(CI)M')
}
foreach ($nom in $acl.Keys) {
    $chemin = Join-Path $racine $nom
    New-Item -Path $chemin -ItemType Directory -Force | Out-Null
    foreach ($entree in $acl[$nom]) { icacls $chemin /grant "DURAND&#92;$entree" }
    New-SmbShare -Name $nom -Path $chemin -FolderEnumerationMode AccessBased -ChangeAccess 'DURAND&#92;Utilisateurs du domaine' -FullAccess 'DURAND&#92;Admins du domaine'
}

# Dossiers personnels : chacun crée et contrôle son seul dossier
$perso = Join-Path $racine 'Perso'
New-Item -Path $perso -ItemType Directory -Force | Out-Null
icacls $perso /inheritance:r /grant:r 'DURAND&#92;Admins du domaine:(OI)(CI)F' '*S-1-5-18:(OI)(CI)F' '*S-1-3-0:(OI)(CI)(IO)F' 'DURAND&#92;Utilisateurs du domaine:(RX,AD)'
New-SmbShare -Name 'Perso$' -Path $perso -FolderEnumerationMode AccessBased -FullAccess 'DURAND&#92;Utilisateurs du domaine'

# FSRM : quota automatique des dossiers personnels, quota souple, filtre de fichiers
$action = New-FsrmAction -Type Event -EventType Warning -Body 'Le dossier [Quota Path] a atteint [Quota Threshold] % de son quota.'
$seuil = New-FsrmQuotaThreshold -Percentage 85 -Action $action
New-FsrmQuotaTemplate -Name 'Perso-2Go' -Size 2GB -Threshold $seuil
New-FsrmAutoQuota -Path $perso -Template 'Perso-2Go'
New-FsrmQuota -Path (Join-Path $racine 'Commun') -Size 100GB -SoftLimit
New-FsrmFileGroup -Name 'Executables-Durand' -IncludePattern @('*.exe', '*.msi', '*.bat', '*.cmd', '*.ps1', '*.vbs', '*.js')
New-FsrmFileScreen -Path (Join-Path $racine 'Commun') -IncludeGroup 'Executables-Durand' -Active</code></pre>
<p>L'espace de noms : sur <code>SRV-FIC01</code> et <code>SRV-DC01</code>, rôle <code>FS-DFS-Namespace</code>, dossier <code>C:&#92;DFSRoots&#92;Partages</code> partagé en lecture pour <em>Tout le monde</em> ; puis une fois :</p>
<pre><code class="lang-powershell">$ns = '&#92;&#92;ad.durand-transports.example&#92;Partages'
New-DfsnRoot -Path $ns -TargetPath '&#92;&#92;SRV-FIC01&#92;Partages' -Type DomainV2 -EnableAccessBasedEnumeration $true
New-DfsnRootTarget -Path $ns -TargetPath '&#92;&#92;SRV-DC01&#92;Partages'
foreach ($nom in 'Commun', 'Compta', 'Direction', 'Exploitation') {
    New-DfsnFolder -Path "$ns&#92;$nom" -TargetPath "&#92;&#92;SRV-FIC01&#92;$nom"
}</code></pre>
<p>Les clichés instantanés s'activent dans les propriétés de <code>D:</code> (deux par jour en semaine par défaut). Le gMSA de la tâche de purge se crée comme en m10-c04 (<code>Add-KdsRootKey</code> une fois par forêt, <code>New-ADServiceAccount -Name 'gMSA-Purge' … -PrincipalsAllowedToRetrieveManagedPassword 'SRV-FIC01$'</code>, puis <code>Install-ADServiceAccount</code> et <code>Test-ADServiceAccount</code> sur <code>SRV-FIC01</code>, qui doit renvoyer <code>True</code>). La tâche planifiée est déclarée avec le compte <code>DURAND&#92;gMSA-Purge$</code>, sans mot de passe ; le gMSA reçoit seulement les droits NTFS nécessaires sur le dossier purgé et le droit d'ouvrir une session en tant que tâche sur <code>SRV-FIC01</code>, jamais l'appartenance à un groupe d'administration.</p>
<p>Points de vigilance : l'autorisation de partage reste large et NTFS fait le tri ; la racine à héritage coupé fait disparaître l'entrée héritée <em>Utilisateurs</em> ; le <code>$</code> de <code>Perso$</code> masque le partage sans le protéger ; un filtre de fichiers se contourne en renommant un fichier.</p>

<h3>5. Stratégies de groupe</h3>
<table>
  <thead><tr><th>GPO</th><th>Liens</th><th>Contenu</th><th>Section désactivée</th></tr></thead>
  <tbody>
    <tr><td>GPO-U-Lecteurs-Reseau</td><td>Siege, Grenoble</td><td>Préférences, action Mettre à jour : <code>P:</code> Commun sans ciblage, <code>S:</code> Compta ciblé GG_Comptabilite ou GG_Direction, <code>T:</code> Exploitation ciblé GG_Exploitation, tous par <code>&#92;&#92;ad.durand-transports.example&#92;Partages</code></td><td>Ordinateur</td></tr>
    <tr><td>GPO-U-Redirection-Dossiers</td><td>Siege, Grenoble</td><td>Documents vers <code>&#92;&#92;SRV-FIC01&#92;Perso$</code>, un dossier par utilisateur</td><td>Ordinateur</td></tr>
    <tr><td>GPO-C-Postes-Securite</td><td>Postes (Siege), Postes (Grenoble)</td><td>Pare-feu actif sur les trois profils ; limite d'inactivité 600 s</td><td>Utilisateur</td></tr>
    <tr><td>GPO-C-Postes-Admins-Locaux</td><td>Postes (Siege), Postes (Grenoble)</td><td>Préférence Utilisateurs et groupes locaux : <code>DURAND&#92;GG_Informatique</code> ajouté à <em>Administrateurs (intégré)</em>, action Mettre à jour</td><td>Utilisateur</td></tr>
    <tr><td>GPO-C-PowerShell-Execution</td><td>Postes (Siege), Postes (Grenoble)</td><td>EnableScripts = 1, ExecutionPolicy = RemoteSigned</td><td>Utilisateur</td></tr>
  </tbody>
</table>
<p>La partie scriptable, sur <code>SRV-DC01</code> :</p>
<pre><code class="lang-powershell">$postes = 'OU=Postes,OU=Siege,DC=ad,DC=durand-transports,DC=example', 'OU=Postes,OU=Grenoble,DC=ad,DC=durand-transports,DC=example'
$cle = 'HKLM&#92;Software&#92;Policies&#92;Microsoft&#92;Windows&#92;PowerShell'
$gpo = New-GPO -Name 'GPO-C-PowerShell-Execution' -Comment "Stratégie d'exécution RemoteSigned"
Set-GPRegistryValue -Name $gpo.DisplayName -Key $cle -ValueName 'EnableScripts' -Type DWord -Value 1
Set-GPRegistryValue -Name $gpo.DisplayName -Key $cle -ValueName 'ExecutionPolicy' -Type String -Value 'RemoteSigned'
$gpo.GpoStatus = 'UserSettingsDisabled'
foreach ($cible in $postes) { New-GPLink -Name $gpo.DisplayName -Target $cible -LinkEnabled Yes }

# Sauvegarde quotidienne des GPO (tâche planifiée) et rapports pour le dossier
$dossier = "C:&#92;Sauvegardes&#92;GPO&#92;$(Get-Date -Format 'yyyy-MM-dd')"
New-Item -ItemType Directory -Path $dossier -Force | Out-Null
Backup-GPO -All -Path $dossier
Get-GPO -All | ForEach-Object { Get-GPOReport -Guid $_.Id -ReportType Html -Path "$dossier&#92;$($_.DisplayName).html" }</code></pre>
<p>Les autres réglages (préférences, sécurité, redirection) se font dans l'éditeur de la GPMC, car le module <code>GroupPolicy</code> ne sait écrire que des valeurs de registre. Aucun filtrage de sécurité n'est nécessaire : le ciblage au niveau de l'élément suffit pour les lecteurs. Si un filtrage était ajouté, <em>Utilisateurs authentifiés</em> ou <em>Ordinateurs du domaine</em> devrait garder le droit <em>Lire</em> (MS16-072). Le magasin central est créé avant la première GPO. Chaque GPO est d'abord testée sur les deux postes pilotes avant d'être considérée comme validée.</p>

<h3>6. Maintenance</h3>
<p>Les cinq rôles FSMO restent sur <code>SRV-DC01</code>, émulateur PDC et source de temps fiable (<code>w32tm /config /manualpeerlist:… /syncfromflags:manual /reliable:yes /update</code>) ; <code>SRV-DC02</code> suit la hiérarchie du domaine. Le dossier décrit la procédure de transfert avant maintenance et rappelle qu'une saisie n'est faite que si <code>SRV-DC01</code> est définitivement perdu, et qu'il ne revient alors jamais en ligne. Aucun instantané de contrôleur n'est autorisé.</p>
<p>Script <code>C:&#92;Admin&#92;Controle-AD.ps1</code> (UTF-8 avec BOM), planifié chaque matin sous le compte <code>SYSTEM</code> de <code>SRV-DC01</code> :</p>
<pre><code class="lang-powershell">$journal = "C:&#92;Admin&#92;Journaux&#92;controle-ad-$(Get-Date -Format 'yyyy-MM-dd').txt"
New-Item -ItemType Directory -Path 'C:&#92;Admin&#92;Journaux' -Force | Out-Null
$echecs = @(Get-ADReplicationFailure -Target 'ad.durand-transports.example' -Scope Domain | Where-Object FailureCount -gt 0)
$partenaires = @(Get-ADReplicationPartnerMetadata -Target 'SRV-DC01', 'SRV-DC02' | Where-Object LastReplicationResult -ne 0)
repadmin /replsummary | Out-File -FilePath $journal -Encoding utf8
if ($echecs.Count -gt 0 -or $partenaires.Count -gt 0) {
    Add-Content -Path $journal -Value 'ALERTE : réplication en échec' -Encoding UTF8
    exit 1
}
Add-Content -Path $journal -Value 'OK : aucune erreur de réplication' -Encoding UTF8
exit 0</code></pre>
<pre><code class="lang-powershell">$action = New-ScheduledTaskAction -Execute 'powershell.exe' -Argument '-NoProfile -File C:&#92;Admin&#92;Controle-AD.ps1'
$declencheur = New-ScheduledTaskTrigger -Daily -At '07:00'
$compte = New-ScheduledTaskPrincipal -UserId 'SYSTEM' -LogonType ServiceAccount -RunLevel Highest
Register-ScheduledTask -TaskName 'Controle-AD' -Action $action -Trigger $declencheur -Principal $compte</code></pre>
<p>La tâche utilise <code>-File</code> et le script se termine par <code>exit 0</code> ou <code>exit 1</code> : le code de sortie est visible dans l'historique du Planificateur et exploitable par la supervision (m14). La routine hebdomadaire ajoute <code>dcdiag /e /q</code>, lu avec discernement (les échecs SystemLog liés à une erreur étrangère à l'annuaire se relativisent ; Advertising et Replications sont toujours graves).</p>

<h3>7. Recette</h3>
<table>
  <thead><tr><th>Test</th><th>Compte, poste</th><th>Résultat attendu</th><th>Explication</th></tr></thead>
  <tbody>
    <tr><td>Ouverture de session, changement de mot de passe imposé</td><td>j.martin, PC-SIE-012</td><td>Nouveau mot de passe demandé</td><td>-ChangePasswordAtLogon $true</td></tr>
    <tr><td>Lecteurs</td><td>j.martin / l.petit / s.bernard</td><td>P: et S: / P: seul / P: et T:</td><td>Ciblage au niveau de l'élément</td></tr>
    <tr><td>Ouverture de Compta par son chemin DFS</td><td>l.petit</td><td>Accès refusé</td><td>Aucun groupe DL_ de Compta</td></tr>
    <tr><td>Lecture de Compta</td><td>c.durand</td><td>Lecture seule</td><td>GG_Direction dans DL_Partage-Compta_R</td></tr>
    <tr><td>Documents redirigés</td><td>j.martin</td><td>&#92;&#92;SRV-FIC01&#92;Perso$&#92;j.martin&#92;Documents</td><td>GPO-U-Redirection-Dossiers, après une nouvelle ouverture de session</td></tr>
    <tr><td>Liste de Perso$</td><td>l.petit</td><td>Son seul dossier visible</td><td>ABE et droits de la racine</td></tr>
    <tr><td>Enregistrer essai.bat dans P:</td><td>e.roussel</td><td>Refusé</td><td>Filtre actif Executables-Durand</td></tr>
    <tr><td>Fichier de plus de 2 Go dans Documents</td><td>j.martin</td><td>Espace insuffisant ; événement à 85 %</td><td>Quota automatique Perso-2Go</td></tr>
    <tr><td>Réinitialisation de j.martin / de adm.dupont</td><td>t.roux</td><td>Réussite / refus</td><td>Délégation limitée aux UO Siege et Grenoble</td></tr>
    <tr><td>GG_Informatique administrateur local</td><td>t.roux, PC-GRE-004</td><td>Élévation sans autre compte</td><td>GPO-C-Postes-Admins-Locaux</td></tr>
    <tr><td>Stratégie d'exécution</td><td>PC-SIE-012</td><td>MachinePolicy RemoteSigned</td><td>GPO-C-PowerShell-Execution</td></tr>
    <tr><td>Départ de e.roussel puis restauration par erreur inverse</td><td>adm.dupont</td><td>Compte désactivé, déplacé ; un compte supprimé est restauré avec son SID et ses groupes</td><td>Procédure de départ, corbeille</td></tr>
    <tr><td>Arrêt de SRV-DC02</td><td>Controle-AD.ps1</td><td>Code de sortie 1 ; ouvertures de session toujours possibles</td><td>Réplication en échec détectée ; SRV-DC01 assure l'authentification</td></tr>
  </tbody>
</table>
<p>Erreurs fréquentes relevées lors des corrections : contrôleur dont la carte pointe vers un DNS extérieur au domaine ; comptes créés dans <code>Users</code> faute de <code>-Path</code> ; droits NTFS donnés à des groupes globaux ou à des utilisateurs ; paramètres utilisateur dans une GPO liée aux UO <code>Postes</code> ; filtrage de sécurité qui retire <em>Utilisateurs authentifiés</em> sans redonner <em>Lire</em> ; chemins de lecteurs contenant <code>SRV-FIC01</code> ; corbeille activée trop tard ; helpdesk placé dans <em>Admins du domaine</em> « pour aller plus vite ».</p>`,
  grille: [
    { critere: "Préparation et création de la forêt, second contrôleur, DNS des contrôleurs, redirecteurs et zones inverses, vérifications fournies", points: 3 },
    { critere: "Sites et sous-réseaux, arborescence d'UO justifiée, redircmp, quota de jonction à zéro, jonction des serveurs et postes dans la bonne UO", points: 2 },
    { critere: "Script de création des comptes idempotent, conventions de nommage, UPN public, attributs, compte d'administration distinct", points: 3 },
    { critere: "Groupes et matrice AGDLP, délégation au helpdesk testée positivement et négativement, gMSA fonctionnel", points: 3 },
    { critere: "Serveur de fichiers : racine durcie, partages et ABE, dossiers personnels cloisonnés, espace de noms de domaine, quotas, filtre et clichés", points: 3 },
    { critere: "Stratégies de groupe conformes (liens, sections, préférences ciblées, MS16-072), vérifiées par gpresult sur les postes pilotes", points: 3 },
    { critere: "Maintenance : corbeille, FSMO et source de temps documentés, contrôle quotidien planifié avec code de sortie, sauvegarde des GPO", points: 2 },
    { critere: "Matrice de recette complète et expliquée, qualité du dossier d'exploitation", points: 1 }
  ]
});

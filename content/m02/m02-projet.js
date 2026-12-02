COURSE.registerProjet({
  module: "m02",
  titre: "Préparer un poste de travail standardisé pour un nouvel arrivant",
  duree: "5 h",
  contexte: `
<p><strong>Transports Durand</strong>, PME de transport et de logistique de 50 salariés (siège à Lyon, agence à Grenoble), accueille le lundi 7 décembre 2026 une nouvelle comptable, <strong>Mathilde Garnier</strong> (identifiant <code>m.garnier</code>), au service Comptabilité du siège. Un PC neuf, livré avec Windows 11 Professionnel en licence OEM, lui est destiné : il deviendra <code>PC-SIE-038</code>.</p>
<p>Le dernier poste remis à un nouvel arrivant avait été préparé « au fil de l'eau » : compte utilisateur administrateur du poste, compte Microsoft personnel saisi à l'OOBE, aucun point de restauration, aucune fiche. Trois mois plus tard, un logiciel installé par l'utilisateur ralentissait le poste et personne ne savait ce qui avait été configuré. Le responsable informatique vous confie la préparation du nouveau poste :</p>
<blockquote><p>« Je veux un poste conforme à notre standard, préparé de façon reproductible, avec un script que l'on pourra réutiliser pour les prochains arrivants. La multifonction de la Comptabilité doit pouvoir déposer les factures numérisées dans un dossier partagé de ce poste, en attendant que le dossier soit migré sur SRV-FIC01. Je veux aussi une fiche réflexe pour le support et un dossier de remise complet, signé par l'utilisatrice. Aucun mot de passe en clair, nulle part. »</p></blockquote>
<p>Le projet mobilise l'ensemble du module : installation, éditions, activation et cycle de vie (m02-c01), comptes, UAC, autorisations NTFS et partages (m02-c02), outils d'administration et journaux (m02-c03), registre, mises à jour et maintenance (m02-c04), dépannage (m02-c05).</p>
<p><strong>Laboratoire</strong> : une VM Windows 11 Entreprise d'évaluation (UEFI, démarrage sécurisé, TPM 2.0, 4 Go de RAM, 64 Go de disque), en réseau NAT, qui tient lieu du poste Pro de production. Le domaine <code>ad.durand-transports.example</code> n'existe pas encore dans le laboratoire : le poste reste en groupe de travail, avec des comptes locaux, et la jonction au domaine est seulement préparée dans la documentation (elle sera réalisée au chapitre m10-c03). Prenez un instantané avant chaque étape qui modifie le système.</p>`,
  cahierDesCharges: [
    "Vérifier l'éligibilité du matériel (TPM 2.0 prêt, démarrage sécurisé actif, UEFI, disque GPT) et consigner les relevés avant toute installation.",
    "Installer Windows 11 dans la version annuelle la plus récente prise en charge (25H2 au moment de la rédaction ; une ISO plus récente, 26H2 par exemple, convient aussi), avec le partitionnement par défaut de l'installateur, sans compte Microsoft personnel, en refusant les options de confidentialité facultatives ; relever édition, version, build, canal de licence et date de fin de support.",
    "Nommer le poste PC-SIE-038 selon la convention de l'entreprise.",
    "Créer un compte local d'administration de secours (admin.local) distinct du compte de l'utilisatrice, un compte standard m.garnier qui devra changer son mot de passe à la première ouverture de session, et un compte de service svc.scan réservé à la multifonction ; laisser désactivés les comptes intégrés Administrateur (RID 500) et Invité (RID 501).",
    "Créer le groupe local GL_Compta contenant m.garnier et attribuer les droits à ce groupe, jamais directement à l'utilisatrice ; désigner les groupes intégrés par leur SID dans les scripts.",
    "Créer le dossier C:\\Scans, désactiver son héritage et n'y laisser que : Contrôle total pour Système et Administrateurs, Modification pour GL_Compta, Lecture et exécution plus Écriture (sans suppression) pour svc.scan ; sauvegarder les ACL d'origine avant modification.",
    "Partager ce dossier sous le nom Scans avec Contrôle total pour Utilisateurs authentifiés (finesse portée par NTFS), et le tester réellement par le réseau avec chacun des comptes.",
    "Configurer le profil par défaut pour que les extensions de fichiers soient affichées dans tous les nouveaux profils, et poser un marqueur HKLM\\SOFTWARE\\TransportsDurand (version du standard, utilisateur, date).",
    "Rattacher le poste à l'anneau 3 de mises à jour : report de 7 jours des mises à jour de qualité et version cible 25H2 ; installer les applications standard depuis des sources officielles.",
    "Activer la protection du système et créer un point de restauration « poste prêt » ; vérifier que WinRE est activé, que TRIM est actif et relever l'état de BitLocker.",
    "Écrire le script Preparer-Poste.ps1 pour Windows PowerShell 5.1 : idempotent, journalisé, sans mot de passe en clair, avec contrôle des codes de retour des outils externes, enregistré en UTF-8 avec BOM.",
    "Rédiger une fiche réflexe de dépannage propre à ce poste et un dossier de remise (fiche de poste, consignes à l'utilisatrice, procédure de jonction au domaine à venir, compte rendu de recette)."
  ],
  livrables: [
    "Le script Preparer-Poste.ps1 commenté, avec son bloc d'aide, enregistré en UTF-8 avec BOM",
    "Le journal d'exécution (transcription) et la fiche de poste produits par le script dans C:\\Remise",
    "La sauvegarde des ACL d'origine de C:\\Scans (fichier icacls /save)",
    "Les relevés de vérification : prérequis matériels, édition, version, build, canal de licence, partitions, ACL et droits du partage",
    "Le compte rendu de recette : tableau des tests réalisés avec le résultat attendu et le résultat obtenu",
    "La fiche réflexe de dépannage du poste (une page)",
    "Le dossier de remise : fiche de poste, consignes à l'utilisatrice, procédure de jonction au domaine préparée, signature"
  ],
  etapes: [
    { titre: "Préparer le laboratoire et vérifier l'éligibilité", html: `
<p>Créez la VM conforme (EFI, démarrage sécurisé, TPM 2.0) comme au TP du chapitre m02-c01, et prenez l'instantané <code>P0-vm-vide</code>. Dans le dossier de remise, préparez le tableau des relevés : modèle, processeur, mémoire, TPM (présent, prêt, version), démarrage sécurisé, style de partition. Après l'installation, vous le compléterez avec les commandes du cours :</p>
<pre><code class="lang-powershell">Get-CimInstance Win32_Processor | Select-Object Name
Get-Tpm | Select-Object TpmPresent, TpmReady
Confirm-SecureBootUEFI
Get-Disk -Number 0 | Select-Object Number, PartitionStyle</code></pre>
<p>En production, ces relevés sont faits <strong>avant</strong> la remise du matériel : un PC dont le processeur n'est pas pris en charge est refusé, jamais installé avec un outil qui supprime les contrôles.</p>` },
    { titre: "Installer Windows et réaliser l'OOBE d'entreprise", html: `
<p>Installez Windows 11 sur l'espace non alloué, sans créer de partition. À l'OOBE, choisissez les options de connexion, puis <strong>Joindre un domaine à la place</strong>, et créez le compte local <code>admin.local</code> avec un mot de passe robuste de votre choix, à conserver dans le coffre de mots de passe de l'équipe. Refusez les options de confidentialité facultatives. Relevez ensuite :</p>
<pre><code class="lang-powershell">Get-ComputerInfo -Property OsName, OSDisplayVersion, OsBuildNumber
Get-Partition -DiskNumber 0 | Select-Object PartitionNumber, DriveLetter, Size, Type
cscript.exe //nologo C:&#92;Windows&#92;System32&#92;slmgr.vbs /dli</code></pre>
<p>Calculez la date de fin de support de la version installée pour l'édition de production (Pro : 24 mois). Prenez l'instantané <code>P1-oobe-terminee</code>.</p>` },
    { titre: "Écrire le script de préparation", html: `
<p>Rédigez <code>C:&#92;Outils&#92;Preparer-Poste.ps1</code> dans un éditeur qui permet de choisir l'encodage (Bloc-notes : « UTF-8 avec BOM » ; Visual Studio Code : « Enregistrer avec l'encodage », UTF-8 with BOM) : Windows PowerShell 5.1 lit sinon mal les accents. Le script doit, dans l'ordre : contrôler les prérequis en lecture seule, créer les comptes et le groupe, préparer le dossier et le partage, régler le profil par défaut et le marqueur, poser l'anneau de mises à jour, activer la protection du système, produire la fiche de poste, puis renommer le poste.</p>
<p>Contraintes : aucune donnée sensible dans le fichier (mots de passe saisis avec <code>Read-Host -AsSecureString</code>), groupes intégrés désignés par leur SID, contrôle de <code>$LASTEXITCODE</code> après chaque outil externe (<code>icacls</code>, <code>reg</code>, <code>net</code>), journal par <code>Start-Transcript</code>, code de sortie 0 en cas de succès et 1 en cas d'échec, et <strong>aucun doublon</strong> si le script est relancé.</p>
<p>Indications : le changement de mot de passe à la première ouverture de session s'impose par la case correspondante de <code>lusrmgr.msc</code> ou par <code>net user m.garnier /logonpasswordchg:yes</code> ; un compte de groupe local se crée avec <code>New-LocalGroup</code>, de la même famille que <code>New-LocalUser</code>. Les fonctions, les blocs <code>try</code>/<code>catch</code> et les codes de sortie sont approfondis en m04-c04 : à ce stade, une suite de commandes commentée, avec un test d'existence (<code>if (-not (…))</code>) avant chaque création, est acceptable ; le corrigé montre la version complète.</p>` },
    { titre: "Exécuter le script et contrôler comptes, droits et partage", html: `
<p>Prenez l'instantané <code>P2-avant-script</code> (le script modifie le registre). Ouvrez une console Windows PowerShell 5.1 <strong>en administrateur</strong>. Sur un poste neuf, la stratégie d'exécution est <code>Restricted</code> : lancez le script avec une dérogation limitée à cette exécution (les stratégies d'exécution sont expliquées en m04-c03) :</p>
<pre><code class="lang-powershell">powershell.exe -NoProfile -ExecutionPolicy Bypass -File C:&#92;Outils&#92;Preparer-Poste.ps1 -NomPoste 'PC-SIE-038' -Utilisateur 'm.garnier' -NomComplet 'Mathilde Garnier'
$LASTEXITCODE</code></pre>
<p>Contrôlez ensuite le résultat avec les outils du cours : <code>Get-LocalUser</code>, <code>Get-LocalGroupMember -SID 'S-1-5-32-544'</code>, <code>icacls C:&#92;Scans</code>, <code>Get-SmbShareAccess -Name Scans</code>, l'onglet <strong>Accès effectif</strong> du dossier pour <code>m.garnier</code> et <code>svc.scan</code>. Redémarrez pour appliquer le nouveau nom, puis relancez le script une seconde fois : il doit se terminer sans erreur (code 0), sans rien créer en double et sans renommer de nouveau le poste. Notez que <code>Checkpoint-Computer</code> n'affiche alors qu'un avertissement, à cause de la limite d'un point de restauration par 24 heures.</p>` },
    { titre: "Installer les outils et vérifier les réglages", html: `
<p>Installez les applications standard depuis leurs sources officielles. Le gestionnaire de paquets <code>winget</code>, intégré à Windows 11 et présenté en m04-c03, le permet en une commande ; vérifiez d'abord les identifiants exacts avec <code>winget search</code> :</p>
<pre><code class="lang-powershell">winget search 7zip
winget install --id 7zip.7zip --source winget
winget install --id Adobe.Acrobat.Reader.64-bit --source winget</code></pre>
<p>Vérifiez ensuite les réglages posés par le script : la page Paramètres, Windows Update doit indiquer que certains paramètres sont gérés par votre organisation ; <code>reg query "HKLM&#92;SOFTWARE&#92;TransportsDurand"</code> affiche le marqueur. Ouvrez une première session avec <code>m.garnier</code> : Windows exige le changement de mot de passe et les extensions de fichiers sont visibles dans l'Explorateur.</p>` },
    { titre: "Conduire la recette", html: `
<p>Réalisez et consignez les tests suivants, avec le résultat attendu et le résultat obtenu :</p>
<ul>
  <li><code>runas /user:PC-SIE-038&#92;m.garnier cmd</code>, puis création, renommage et suppression d'un fichier dans <code>&#92;&#92;localhost&#92;Scans</code> : tout réussit ;</li>
  <li>la même chose avec <code>svc.scan</code> : création et modification réussissent, suppression refusée ;</li>
  <li>un compte standard temporaire <code>test.refus</code>, hors de GL_Compta : accès refusé au partage ; supprimez ensuite ce compte ;</li>
  <li><code>whoami /groups</code> dans la session de <code>m.garnier</code> : elle n'est pas membre des Administrateurs ; une élévation lui demande des identifiants ;</li>
  <li><code>reagentc /info</code> : WinRE activé ; <code>Get-ComputerRestorePoint</code> : le point « poste prêt » existe ;</li>
  <li><code>Get-WinEvent -FilterHashtable @{ LogName = 'System'; Level = 1, 2; StartTime = (Get-Date).AddDays(-1) }</code> : aucune erreur inexpliquée depuis la préparation.</li>
</ul>
<p>Prenez l'instantané <code>P3-poste-pret</code>.</p>` },
    { titre: "Rédiger la fiche réflexe de dépannage", html: `
<p>En une page, pour le support de niveau 1, listez les incidents les plus probables sur ce poste et la première action pour chacun : écran de récupération BitLocker, poste qui ne démarre plus, écran d'arrêt, profil temporaire, lenteur, impossibilité de déposer un scan, mise à jour qui casse une application. Chaque ligne indique où se trouve l'information (journal, ID d'événement, clé de registre, console) et le seuil au-delà duquel on escalade ou l'on redéploie. Testez au moins une ligne de la fiche en provoquant l'incident sur la VM, par exemple l'arrêt brutal (événements 41 et 6008), puis revenez à l'instantané <code>P3-poste-pret</code>.</p>` },
    { titre: "Constituer le dossier de remise", html: `
<p>Rassemblez dans <code>C:&#92;Remise</code> et dans le ticket : la fiche de poste produite par le script, complétée à la main (date de fin de support, emplacement du mot de passe de <code>admin.local</code> dans le coffre) ; le journal d'exécution ; la sauvegarde des ACL ; le compte rendu de recette ; la fiche réflexe ; la procédure de jonction au domaine préparée pour m10-c03 ; les consignes remises à l'utilisatrice, qu'elle signe. Vérifiez qu'aucun document ne contient de mot de passe.</p>` }
  ],
  corrige: `
<h3>1. Démarche et choix structurants</h3>
<p>Le fil conducteur est le <strong>poste jetable et reproductible</strong> : tout ce qui est configuré est écrit dans un script relançable et dans une fiche, les données de l'utilisatrice sont destinées au serveur de fichiers, et l'on doit pouvoir réinstaller ou remplacer le poste sans perte ni oubli. Les choix suivants découlent directement du module :</p>
<ul>
  <li><strong>Édition</strong> : Pro au minimum en production (jonction au domaine, stratégies de groupe, BitLocker) ; l'évaluation Entreprise du laboratoire en tient lieu. Un PC livré en Famille serait mis à niveau par une clé Pro avant tout.</li>
  <li><strong>Comptes</strong> : un compte d'administration de secours distinct, un compte <strong>standard</strong> pour l'utilisatrice (un courriel piégé ouvert depuis un compte standard n'obtient pas les droits d'administration), un compte de service dédié à la multifonction. Les comptes intégrés restent désactivés. En production, le mot de passe de <code>admin.local</code> sera unique et renouvelé par Windows LAPS (m13-c02).</li>
  <li><strong>Droits</strong> : attribués à un <strong>groupe</strong> (<code>GL_Compta</code>), héritage désactivé sur <code>C:&#92;Scans</code>, partage large et finesse portée par NTFS, conformément à la règle du plus restrictif.</li>
  <li><strong>Partage sur un poste client</strong> : c'est une exception, justifiée par la multifonction et temporaire ; la cible est un dossier sur <code>SRV-FIC01</code> (m10-c06). Depuis Windows 11 24H2, l'accès invité aux partages est bloqué : la multifonction doit s'authentifier avec <code>svc.scan</code>, ce qui est de toute façon la bonne pratique.</li>
</ul>

<h3>2. Relevés attendus après l'installation</h3>
<p>Exemple représentatif sur la VM de laboratoire :</p>
<pre class="terminal">PS C:&#92;&gt; Get-ComputerInfo -Property OsName, OSDisplayVersion, OsBuildNumber

OsName                                         OSDisplayVersion OsBuildNumber
------                                         ---------------- -------------
Microsoft Windows 11 Entreprise Évaluation     25H2             26200

PS C:&#92;&gt; Get-Partition -DiskNumber 0 | Select-Object PartitionNumber, DriveLetter, Size, Type

PartitionNumber DriveLetter        Size Type
--------------- -----------        ---- ----
              1                104857600 System
              2                 16777216 Reserved
              3           C  67466428416 Basic
              4                829423616 Recovery</pre>
<p>On vérifie : disque GPT et quatre partitions (EFI, MSR, Windows, récupération), <code>Confirm-SecureBootUEFI</code> à <code>True</code>, TPM prêt. La version 25H2 en édition Pro est supportée jusqu'en <strong>octobre 2027</strong> : la fiche de poste porte cette date, et le passage à la version suivante doit être planifié avant. Le canal de licence de l'évaluation est un canal limité dans le temps ; en production, on attend <code>OEM_DM</code> et l'état « avec licence ».</p>

<h3>3. Le script de préparation</h3>
<p>Enregistré en <strong>UTF-8 avec BOM</strong> dans <code>C:&#92;Outils&#92;Preparer-Poste.ps1</code>, pour Windows PowerShell 5.1 (les cmdlets <code>Checkpoint-Computer</code> et <code>Enable-ComputerRestore</code> n'existent pas dans PowerShell 7) :</p>
<pre><code class="lang-powershell">#Requires -Version 5.1
#Requires -RunAsAdministrator
&lt;#
.SYNOPSIS
    Prépare un poste Windows 11 standard de Transports Durand pour un nouvel arrivant.
.DESCRIPTION
    Comptes locaux, dossier de numérisation partagé, profil par défaut, marqueur de poste,
    anneau de mises à jour, protection du système et fiche de poste.
    Idempotent : une seconde exécution ne crée aucun doublon. Aucun mot de passe n'est stocké.
    À enregistrer en UTF-8 avec BOM ; à exécuter dans Windows PowerShell 5.1, console élevée,
    AVANT la première ouverture de session de l'utilisateur (profil par défaut).
.EXAMPLE
    .&#92;Preparer-Poste.ps1 -NomPoste 'PC-SIE-038' -Utilisateur 'm.garnier' -NomComplet 'Mathilde Garnier'
#&gt;
param(
    [string]$NomPoste    = 'PC-SIE-038',
    [string]$Utilisateur = 'm.garnier',
    [string]$NomComplet  = 'Mathilde Garnier'
)

$ErrorActionPreference = 'Stop'
$dossierRemise = 'C:&#92;Remise'
$dossierScans  = 'C:&#92;Scans'
$codeSortie    = 1
New-Item -ItemType Directory -Path $dossierRemise -Force | Out-Null
Start-Transcript -Path ("$dossierRemise&#92;preparation-{0:yyyy-MM-dd_HHmm}.log" -f (Get-Date)) | Out-Null

# Les outils externes (icacls, reg, net) ne déclenchent pas d'exception : on teste leur code de retour
function Test-CodeRetour {
    param([string]$Etape)
    if ($LASTEXITCODE -ne 0) { throw "Échec de l'étape « $Etape » (code $LASTEXITCODE)" }
}

# Nom localisé d'un groupe ou d'une identité à partir de son SID (indépendant de la langue)
function Get-NomLocalise {
    param([string]$Sid)
    ([System.Security.Principal.SecurityIdentifier]$Sid).Translate([System.Security.Principal.NTAccount]).Value
}

# Ajoute un compte à un groupe intégré désigné par son SID, seulement s'il n'en est pas déjà membre
function Add-MembreSiAbsent {
    param([string]$GroupeSid, [string]$Membre)
    $present = Get-LocalGroupMember -SID $GroupeSid | Where-Object { $_.Name -like "*&#92;$Membre" }
    if (-not $present) { Add-LocalGroupMember -SID $GroupeSid -Member $Membre }
}

try {
    # 1. Prérequis, en lecture seule : on avertit sans bloquer
    Write-Host '1. Contrôle des prérequis' -ForegroundColor Cyan
    if (-not (Get-Tpm).TpmReady) { Write-Warning 'TPM absent ou non prêt : vérifier l''UEFI.' }
    try { $secureBoot = Confirm-SecureBootUEFI } catch { $secureBoot = $false }
    if (-not $secureBoot) { Write-Warning 'Démarrage sécurisé inactif ou démarrage en mode hérité.' }
    $style = (Get-Disk -Number 0).PartitionStyle
    if ($style -ne 'GPT') { Write-Warning "Disque système en $style : GPT attendu." }

    # 2. Comptes : mot de passe saisi de façon masquée, uniquement à la création
    Write-Host '2. Comptes et groupes' -ForegroundColor Cyan
    $comptes = @(
        @{ Nom = 'admin.local'; Complet = 'Administration locale de secours'; Groupe = 'S-1-5-32-544' },
        @{ Nom = $Utilisateur;  Complet = $NomComplet;                         Groupe = 'S-1-5-32-545' },
        @{ Nom = 'svc.scan';    Complet = 'Dépôt des numérisations';           Groupe = $null }
    )
    foreach ($compte in $comptes) {
        if (-not (Get-LocalUser -Name $compte.Nom -ErrorAction SilentlyContinue)) {
            $mdp = Read-Host -AsSecureString -Prompt "Mot de passe initial de $($compte.Nom)"
            New-LocalUser -Name $compte.Nom -FullName $compte.Complet -Password $mdp | Out-Null
            Write-Host "Compte $($compte.Nom) créé."
            if ($compte.Nom -eq $Utilisateur) {
                net.exe user $Utilisateur /logonpasswordchg:yes | Out-Null
                Test-CodeRetour -Etape 'changement de mot de passe à la première session'
            }
        }
        if ($compte.Groupe) { Add-MembreSiAbsent -GroupeSid $compte.Groupe -Membre $compte.Nom }
    }
    Set-LocalUser -Name 'svc.scan' -PasswordNeverExpires $true -UserMayChangePassword $false

    # Comptes intégrés Administrateur (RID 500) et Invité (RID 501) : désactivés
    Get-LocalUser | Where-Object { $_.SID.Value -match '-50[01]$' -and $_.Enabled } | Disable-LocalUser

    if (-not (Get-LocalGroup -Name 'GL_Compta' -ErrorAction SilentlyContinue)) {
        New-LocalGroup -Name 'GL_Compta' -Description 'Comptabilité : numérisations' | Out-Null
    }
    if (-not (Get-LocalGroupMember -Group 'GL_Compta' | Where-Object { $_.Name -like "*&#92;$Utilisateur" })) {
        Add-LocalGroupMember -Group 'GL_Compta' -Member $Utilisateur
    }

    # 3. Dossier des numérisations : sauvegarde des ACL d'origine une seule fois, puis droits
    Write-Host '3. Dossier C:&#92;Scans et partage' -ForegroundColor Cyan
    New-Item -ItemType Directory -Path $dossierScans -Force | Out-Null
    $sauvegardeAcl = "$dossierRemise&#92;acl-scans-origine.txt"
    if (-not (Test-Path -Path $sauvegardeAcl)) {
        icacls $dossierScans /save $sauvegardeAcl
        Test-CodeRetour -Etape 'sauvegarde des ACL'
    }
    icacls $dossierScans /inheritance:d
    Test-CodeRetour -Etape 'désactivation de l''héritage'
    # *SID désigne un compte par son SID : Utilisateurs (S-1-5-32-545), Utilisateurs authentifiés (S-1-5-11)
    icacls $dossierScans /remove '*S-1-5-32-545'
    Test-CodeRetour -Etape 'retrait du groupe Utilisateurs'
    icacls $dossierScans /remove '*S-1-5-11'
    Test-CodeRetour -Etape 'retrait des Utilisateurs authentifiés'
    icacls $dossierScans /grant 'GL_Compta:(OI)(CI)M'
    Test-CodeRetour -Etape 'droits de GL_Compta'
    icacls $dossierScans /grant 'svc.scan:(OI)(CI)(RX,W)'
    Test-CodeRetour -Etape 'droits de svc.scan'

    if (-not (Get-SmbShare -Name 'Scans' -ErrorAction SilentlyContinue)) {
        New-SmbShare -Name 'Scans' -Path $dossierScans -FullAccess (Get-NomLocalise -Sid 'S-1-5-11') -Description 'Numérisations de la multifonction Comptabilité' | Out-Null
    }

    # 4. Profil par défaut : extensions visibles pour tous les profils créés ensuite
    Write-Host '4. Profil par défaut et marqueur de poste' -ForegroundColor Cyan
    reg.exe load 'HKU&#92;ProfilDefaut' 'C:&#92;Users&#92;Default&#92;NTUSER.DAT'
    Test-CodeRetour -Etape 'chargement de la ruche du profil par défaut'
    try {
        reg.exe add 'HKU&#92;ProfilDefaut&#92;Software&#92;Microsoft&#92;Windows&#92;CurrentVersion&#92;Explorer&#92;Advanced' /v HideFileExt /t REG_DWORD /d 0 /f
        Test-CodeRetour -Etape 'affichage des extensions'
    }
    finally {
        reg.exe unload 'HKU&#92;ProfilDefaut'
    }

    # Marqueur : New-Item -Force sur une clé existante l'effacerait, d'où le test préalable
    $cleDurand = 'HKLM:&#92;SOFTWARE&#92;TransportsDurand'
    if (-not (Test-Path -Path $cleDurand)) { New-Item -Path $cleDurand | Out-Null }
    New-ItemProperty -Path $cleDurand -Name 'PosteStandard' -Value '2026.12' -PropertyType String -Force | Out-Null
    New-ItemProperty -Path $cleDurand -Name 'Utilisateur' -Value $Utilisateur -PropertyType String -Force | Out-Null
    New-ItemProperty -Path $cleDurand -Name 'DatePreparation' -Value (Get-Date -Format 'yyyy-MM-dd') -PropertyType String -Force | Out-Null

    # 5. Anneau 3 : poste hors domaine, valeurs de stratégie posées localement
    #    En domaine, la GPO de l'anneau 3 les fournit (m10-c05) et ce bloc est retiré.
    Write-Host '5. Anneau de mises à jour' -ForegroundColor Cyan
    $cleWU = 'HKLM:&#92;SOFTWARE&#92;Policies&#92;Microsoft&#92;Windows&#92;WindowsUpdate'
    if (-not (Test-Path -Path $cleWU)) { New-Item -Path $cleWU -Force | Out-Null }
    New-ItemProperty -Path $cleWU -Name 'DeferQualityUpdates' -Value 1 -PropertyType DWord -Force | Out-Null
    New-ItemProperty -Path $cleWU -Name 'DeferQualityUpdatesPeriodInDays' -Value 7 -PropertyType DWord -Force | Out-Null
    New-ItemProperty -Path $cleWU -Name 'TargetReleaseVersion' -Value 1 -PropertyType DWord -Force | Out-Null
    New-ItemProperty -Path $cleWU -Name 'ProductVersion' -Value 'Windows 11' -PropertyType String -Force | Out-Null
    New-ItemProperty -Path $cleWU -Name 'TargetReleaseVersionInfo' -Value '25H2' -PropertyType String -Force | Out-Null

    # 6. Protection du système (Windows PowerShell 5.1) ; un seul point par période de 24 heures
    Write-Host '6. Protection du système' -ForegroundColor Cyan
    Enable-ComputerRestore -Drive 'C:&#92;'
    Checkpoint-Computer -Description "Poste standard $NomPoste prêt" -RestorePointType MODIFY_SETTINGS

    # 7. Fiche de poste
    Write-Host '7. Fiche de poste' -ForegroundColor Cyan
    $os   = Get-CimInstance -ClassName Win32_OperatingSystem
    $cs   = Get-CimInstance -ClassName Win32_ComputerSystem
    $bios = Get-CimInstance -ClassName Win32_BIOS
    try   { $bl = Get-BitLockerVolume -MountPoint 'C:'; $etatBitLocker = "$($bl.VolumeStatus) / $($bl.ProtectionStatus)" }
    catch { $etatBitLocker = 'non disponible' }
    $fiche = [PSCustomObject]@{
        'Nom actuel'          = $env:COMPUTERNAME
        'Nom cible'           = $NomPoste
        'Modèle'              = "$($cs.Manufacturer) $($cs.Model)"
        'Numéro de série'     = $bios.SerialNumber
        'Système'             = $os.Caption
        'Version'             = (Get-ItemProperty -Path 'HKLM:&#92;SOFTWARE&#92;Microsoft&#92;Windows NT&#92;CurrentVersion').DisplayVersion
        'Build'               = $os.BuildNumber
        'Mémoire (Go)'        = [math]::Round($cs.TotalPhysicalMemory / 1GB, 1)
        'C: libre (Go)'       = [math]::Round((Get-Volume -DriveLetter C).SizeRemaining / 1GB, 1)
        'BitLocker'           = $etatBitLocker
        'Utilisateur'         = $Utilisateur
        'Partage'             = '&#92;&#92;' + $NomPoste + '&#92;Scans'
        'Date de préparation' = Get-Date -Format 'dd/MM/yyyy HH:mm'
    }
    $cheminFiche = "$dossierRemise&#92;fiche-$NomPoste.txt"
    $fiche | Format-List | Out-File -FilePath $cheminFiche -Encoding utf8
    reagentc.exe /info | Out-File -FilePath $cheminFiche -Append -Encoding utf8
    fsutil.exe behavior query DisableDeleteNotify | Out-File -FilePath $cheminFiche -Append -Encoding utf8
    icacls $dossierScans | Out-File -FilePath $cheminFiche -Append -Encoding utf8
    Get-SmbShareAccess -Name 'Scans' | Format-Table Name, AccountName, AccessRight -AutoSize |
        Out-File -FilePath $cheminFiche -Append -Encoding utf8

    # 8. Nom du poste, en dernier : il ne prend effet qu'au redémarrage
    if ($env:COMPUTERNAME -ne $NomPoste) {
        Rename-Computer -NewName $NomPoste -Force
        Write-Warning "Poste renommé en $NomPoste : redémarrer pour appliquer le nouveau nom."
    }
    Write-Host "Préparation terminée. Fiche : $cheminFiche" -ForegroundColor Green
    $codeSortie = 0
}
catch {
    Write-Error "Préparation interrompue : $($_.Exception.Message)" -ErrorAction Continue
    $codeSortie = 1
}
finally {
    Stop-Transcript | Out-Null
}
exit $codeSortie</code></pre>

<h3>4. Points clés du script</h3>
<ul>
  <li><strong>Aucun mot de passe stocké</strong> : <code>Read-Host -AsSecureString</code> à la création seulement ; la transcription n'enregistre pas la saisie masquée. <code>net user … /logonpasswordchg:yes</code> oblige l'utilisatrice à choisir son propre mot de passe à la première session : le technicien ne le connaît plus ensuite.</li>
  <li><strong>Indépendance de la langue</strong> : groupes intégrés désignés par leur SID (<code>S-1-5-32-544</code>, <code>S-1-5-32-545</code>), syntaxe <code>*SID</code> d'icacls, et traduction du SID <code>S-1-5-11</code> en nom localisé pour <code>New-SmbShare</code>.</li>
  <li><strong>Idempotence</strong> : chaque création est précédée d'un test d'existence ; la sauvegarde des ACL n'est faite qu'une fois (sinon la seconde exécution sauvegarderait l'ACL déjà modifiée comme « origine ») ; les commandes icacls répétées n'ajoutent pas d'entrée en double ; <code>New-ItemProperty -Force</code> remplace une valeur existante. Piège évité : sur le registre, <code>New-Item -Force</code> appliqué à une clé <strong>existante</strong> la recrée vide, en perdant ses valeurs et sous-clés ; on teste donc son existence d'abord.</li>
  <li><strong>Codes de retour</strong> : <code>$ErrorActionPreference = 'Stop'</code> transforme les erreurs des cmdlets en exceptions, mais les outils externes ne déclenchent rien : <code>Test-CodeRetour</code> lit <code>$LASTEXITCODE</code> après chacun. Le <code>finally</code> du bloc de profil garantit le <code>reg unload</code> même en cas d'échec : une ruche restée chargée bloquerait la création des profils.</li>
  <li><strong>Profil par défaut</strong> : modifier la ruche <code>C:&#92;Users&#92;Default&#92;NTUSER.DAT</code> ne concerne que les profils <strong>créés ensuite</strong>, d'où l'exécution avant la première session de <code>m.garnier</code>. Un réglage posé dans le HKCU du technicien n'aurait concerné que lui.</li>
  <li><strong>Anneau de mises à jour</strong> : les valeurs écrites sous <code>Policies</code> sont celles que produirait la stratégie locale ; vérifiez-les en configurant le même réglage dans <code>gpedit.msc</code> sur une VM de test et en comparant le registre. En domaine, elles viendront de la GPO et seraient réécrites par elle.</li>
  <li><strong>svc.scan</strong> : <code>(RX,W)</code> permet de créer et de modifier sans supprimer. Si la multifonction écrit puis efface un fichier de test lors de sa configuration, on lui accorde la Modification. Amélioration à prévoir en durcissement : interdire à ce compte l'ouverture de session locale.</li>
</ul>
<p>Sortie attendue de la vérification des droits (exemple représentatif) :</p>
<pre class="terminal">PS C:&#92;&gt; icacls C:&#92;Scans
C:&#92;Scans PC-SIE-038&#92;GL_Compta:(OI)(CI)(M)
          PC-SIE-038&#92;svc.scan:(OI)(CI)(RX,W)
          BUILTIN&#92;Administrateurs:(OI)(CI)(F)
          AUTORITE NT&#92;Système:(OI)(CI)(F)

1 fichiers correctement traités ; échec du traitement de 0 fichiers

PS C:&#92;&gt; Get-SmbShareAccess -Name Scans

Name  ScopeName AccountName                           AccessControlType AccessRight
----  --------- -----------                           ----------------- -----------
Scans *         AUTORITE NT&#92;Utilisateurs authentifiés Allow             Full</pre>
<p>Selon les droits hérités de <code>C:&#92;</code> au moment de la conversion, d'autres entrées peuvent apparaître (par exemple <code>CREATEUR PROPRIETAIRE</code>) : on les examine et on les documente plutôt que de les supprimer à l'aveugle.</p>

<h3>5. Compte rendu de recette attendu</h3>
<table>
  <thead><tr><th>Test</th><th>Attendu</th></tr></thead>
  <tbody>
    <tr><td>Seconde exécution du script</td><td>Code de sortie 0, aucun compte, groupe, partage ni entrée d'ACL en double</td></tr>
    <tr><td>m.garnier crée, renomme, supprime dans <code>&#92;&#92;localhost&#92;Scans</code></td><td>Réussite (Modification NTFS, partage en Contrôle total : le plus restrictif donne Modification)</td></tr>
    <tr><td>svc.scan crée puis supprime un fichier</td><td>Création réussie, suppression refusée</td></tr>
    <tr><td>Compte test.refus hors GL_Compta</td><td>Accès refusé (refus implicite), compte supprimé après le test</td></tr>
    <tr><td><code>whoami /groups</code> de m.garnier</td><td>Pas de groupe Administrateurs ; l'élévation demande des identifiants</td></tr>
    <tr><td>Première session de m.garnier</td><td>Changement de mot de passe exigé, extensions visibles</td></tr>
    <tr><td>Comptes intégrés</td><td>Administrateur (RID 500) et Invité (RID 501) désactivés</td></tr>
    <tr><td><code>reagentc /info</code>, <code>Get-ComputerRestorePoint</code>, TRIM</td><td>WinRE activé, point « poste prêt » présent, <code>DisableDeleteNotify = 0</code></td></tr>
  </tbody>
</table>

<h3>6. Fiche réflexe de dépannage (modèle de correction)</h3>
<table>
  <thead><tr><th>Symptôme</th><th>Première action</th><th>Où regarder</th></tr></thead>
  <tbody>
    <tr><td>Écran de récupération BitLocker</td><td>Vérifier l'identité, retrouver la clé par son identifiant, puis la renouveler</td><td>Annuaire (après m10) ; d'ici là, coffre de l'équipe</td></tr>
    <tr><td>BCD absent ou endommagé</td><td>WinRE, outil de redémarrage système, puis <code>bcdboot</code> après <code>diskpart list volume</code></td><td>Lettres de lecteur de WinRE</td></tr>
    <tr><td>Écran d'arrêt</td><td>Relever le code ; même pilote : retour arrière ; codes variés : <code>mdsched</code></td><td>Système, 1001 BugCheck ; <code>perfmon /rel</code> ; <code>C:&#92;Windows&#92;Minidump</code></td></tr>
    <tr><td>Profil temporaire</td><td>Sauver les fichiers du bureau temporaire, exporter ProfileList, corriger la clé <code>.bak</code></td><td>Application, 1511 ; <code>ProfileList</code></td></tr>
    <tr><td>Lenteur</td><td>Qualifier (quoi, depuis quand, quand, qui), puis mesurer ; faire Redémarrer</td><td>Gestionnaire des tâches, Applications de démarrage, Diagnostics-Performance 100</td></tr>
    <tr><td>Scan impossible à déposer</td><td>Tester <code>&#92;&#92;PC-SIE-038&#92;Scans</code> avec <code>svc.scan</code> ; vérifier mot de passe et droits</td><td><code>Get-SmbShareAccess</code>, <code>icacls</code>, Sécurité 4625</td></tr>
    <tr><td>Application cassée après une cumulative</td><td>Vérifier les problèmes connus (KIR), suspendre l'anneau, sinon désinstaller la cumulative</td><td>Historique des mises à jour, <code>DISM /Get-Packages</code></td></tr>
  </tbody>
</table>
<p>Règle d'escalade : au-delà d'une heure de diagnostic infructueux, et les données étant sur le serveur, on redéploie le poste avec le script, après avoir noté les observations dans le ticket.</p>

<h3>7. Dossier de remise</h3>
<ul>
  <li><strong>Fiche de poste</strong> produite par le script, complétée : date de fin de support de la version (octobre 2027 pour la 25H2 en Pro), emplacement du mot de passe de <code>admin.local</code> dans le coffre (jamais le mot de passe lui-même), instantanés ou points de restauration disponibles.</li>
  <li><strong>Procédure de jonction préparée</strong> pour m10-c03 : vérifier la résolution DNS vers <code>SRV-DC01</code> et <code>SRV-DC02</code>, puis <code>Add-Computer -DomainName ad.durand-transports.example -Credential DURAND&#92;adm.dupont -Restart</code> ; ensuite, le compte <code>m.garnier</code> local sera remplacé par <code>DURAND&#92;m.garnier</code> et le partage local migré sur <code>SRV-FIC01</code>.</li>
  <li><strong>Consignes à l'utilisatrice</strong>, signées : compte standard, aucun logiciel personnel, aucun compte Microsoft personnel, documents de travail sur le partage du service (pas sur le bureau), Redémarrer plutôt qu'Arrêter quand le support le demande, signaler tout écran inhabituel au support.</li>
  <li><strong>Compte rendu de recette</strong>, journal d'exécution et sauvegarde des ACL.</li>
</ul>
<p><strong>Erreurs fréquentes</strong> : rendre l'utilisatrice administratrice « pour qu'elle puisse installer ses outils » ; écrire un mot de passe dans le script ou dans la fiche ; accorder les droits à <code>m.garnier</code> au lieu du groupe ; laisser le partage en Lecture pour Tout le monde, ce qui bloque l'écriture de la multifonction ; poser les extensions dans le HKCU du technicien ; relancer le script et écraser la sauvegarde des ACL d'origine ; remettre le poste sans point de restauration ni fiche.</p>`,
  grille: [
    { critere: "Installation conforme et vérifiée : prérequis relevés, partitionnement par défaut, OOBE sans compte personnel, nom, édition, version, build, canal de licence et date de fin de support", points: 3 },
    { critere: "Comptes et groupes : séparation administration et utilisation, compte de service dédié, comptes intégrés désactivés, changement de mot de passe à la première session, droits attribués au groupe", points: 3 },
    { critere: "Droits NTFS et partage : héritage maîtrisé, moindre privilège (Écriture sans suppression pour svc.scan), partage large avec finesse NTFS, sauvegarde des ACL, tests réels par le réseau", points: 4 },
    { critere: "Outils et réglages : applications standard depuis des sources officielles, profil par défaut, marqueur de poste, anneau de mises à jour vérifié", points: 2 },
    { critere: "Maintenance et résilience : point de restauration, WinRE activé, TRIM, état de BitLocker relevé", points: 2 },
    { critere: "Script : idempotent, sans mot de passe en clair, SID plutôt que noms localisés, codes de retour contrôlés, journalisation, UTF-8 avec BOM", points: 2 },
    { critere: "Fiche réflexe de dépannage exacte, propre au poste, avec sources d'information et règle d'escalade", points: 2 },
    { critere: "Dossier de remise et recette : fiche de poste complète, consignes signées, procédure de jonction préparée, compte rendu de recette sans mot de passe", points: 2 }
  ]
});

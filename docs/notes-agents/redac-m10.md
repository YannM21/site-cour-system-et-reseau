# Notes du rédacteur m10 (c03 à c07)

## Ajouts au référentiel du laboratoire (hors §10), communs à c03-c07
- Sites AD : `LYON-SIEGE` (renommage de Default-First-Site-Name, sous-réseau 10.10.0.0/16, repris de m10-c02) et `GRENOBLE-AGENCE` (10.20.0.0/16) ; lien de sites `DEFAULTIPSITELINK` conservé, réplication toutes les 15 min.
- Redirecteurs DNS des DC : 192.0.2.53 et 198.51.100.53 (repris de m09-c03).
- Arborescence d'UO (compatible avec le DN de m10-c02 `OU=Utilisateurs,OU=Exploitation,OU=Siege`) :
  - `OU=Siege` : `OU=Direction`, `OU=Comptabilite`, `OU=Exploitation`, `OU=Commercial`, `OU=Informatique`, chacune avec `OU=Utilisateurs` ; `OU=Postes` (ordinateurs du siège, cible de redircmp).
  - `OU=Grenoble` : `OU=Utilisateurs`, `OU=Postes`.
  - `OU=Serveurs` (serveurs membres, dont SRV-FIC01).
  - `OU=Groupes` (groupes globaux GG_ et domaine local DL_).
  - `OU=Administration` : `OU=Comptes-Admin` (adm.dupont), `OU=Comptes-Service`.
- Comptes : j.martin → `OU=Utilisateurs,OU=Comptabilite,OU=Siege` ; l.petit → `OU=Utilisateurs,OU=Commercial,OU=Siege` ; s.bernard → `OU=Utilisateurs,OU=Grenoble` (department Exploitation, office Grenoble).
- Groupes globaux : GG_Direction, GG_Comptabilite, GG_Exploitation, GG_Commercial, GG_Informatique, GG_Grenoble, GG_Helpdesk.
- Groupes domaine local : DL_Partage-Compta_RW, DL_Partage-Compta_R, DL_Partage-Exploitation_RW, DL_Partage-Commun_RW, DL_Partage-Direction_RW.
- gMSA : `gMSA-Purge` (déjà cité ailleurs sous `DURAND\gMSA-Purge$`).
- ms-DS-MachineAccountQuota ramené à 0 ; jonction déléguée à GG_Informatique sur `OU=Postes`.

## Incohérence constatée (à trancher par l'orchestrateur)
- m10-c02 présente « Julie Martin, de l'exploitation » (department Exploitation, DN `CN=Julie Martin,OU=Utilisateurs,OU=Exploitation,OU=Siege`) alors que le §10 indique Julien Martin, Comptabilité. Les chapitres c03-c07 suivent le §10.

## Sorties « exemple représentatif » et points incertains
- c03 : valeur `Win2025` de -ForestMode/-DomainMode : absente de la page Learn d'Install-ADDSForest consultée (liste jusqu'à WinThreshold) ; donnée de mémoire, le cours renvoie à la complétion et à « Afficher le script ». Minimum forêt 2016 pour un DC 2025 et fonctionnement 32 ko (simulation 8 ko par défaut, activation irréversible, nom « Database 32k pages feature ») vérifiés sur Learn (pages functional levels et 32k-pages-optional-feature).
- c03 : sorties `Get-ADDomain | Format-List` et `nltest /sc_verify` : exemples représentatifs. Texte des avertissements de Test-ADDSForestInstallation résumé de mémoire.
- c03 : paramètres d'Add-Computer, Remove-Computer, Rename-Computer, Test-ComputerSecureChannel relevés localement (Windows PowerShell 5.1) ; absence de ces cmdlets dans PowerShell 7 (sauf Rename-Computer) : de mémoire. Paramètres d'Install-ADDSForest / Install-ADDSDomainController vérifiés sur Learn.
- c03 : durcissement de la réutilisation des comptes d'ordinateur (KB5020276, octobre 2022) et texte du message d'erreur : de mémoire, paraphrasé. Changement du mot de passe machine tous les 30 jours, quota de 10 : connus, non revérifiés.
- c03 : nom de groupe « Admins du domaine » (système français) utilisé dans Add-ADGroupMember.
- c04 : UO `OU=Desactives` ajoutée à la racine (comptes des partants, suppression après 90 jours) ; numéro de ticket fictif 4127 ; fichier C:\Admin\arrivees.csv.
- c04 : syntaxe dsacls de délégation (CA;Reset Password;user, RPWP;pwdLastSet;user, RPWP;lockoutTime;user, /I:S) : de mémoire, conforme aux exemples courants de la documentation ; non testable ici.
- c04 : retard de réplication de lastLogonTimestamp « une quinzaine de jours » (9 à 14 jours par défaut) et renouvellement gMSA tous les 30 jours : de mémoire. dMSA de Windows Server 2025 cités sans détail.
- c04 : -Encoding UTF8 d'Import-Csv présenté comme identique en 5.1 et 7 (lecture) : de mémoire.
- c05 : GPO ajoutées : GPO-U-Lecteurs-Reseau (P: Commun, S: Compta ciblé GG_Comptabilite/GG_Direction, T: Exploitation ciblé GG_Exploitation, via \ad.durand-transports.example\Partages), GPO-C-Postes-Securite, GPO-C-Postes-Admins-Locaux (GG_Informatique dans Administrateurs, préférence Utilisateurs et groupes locaux), GPO-U-Redirection-Dossiers (\SRV-FIC01\Perso$\%USERNAME%), GPO-C-PowerShell-Execution (RemoteSigned), GPO-U-Poste-Partage (bouclage pour PC-SIE-012) ; conventions GPO-C- / GPO-U- ; ticket fictif 4150 ; GUID d'exemple inventé.
- c05 : sortie `gpresult /r` (libellés français) : exemple représentatif, libellés de mémoire. Intitulés français des réglages (bouclage, limite d'inactivité) de mémoire.
- c05 : clé de stratégie PowerShell 7 (HKLM\Software\Policies\Microsoft\PowerShellCore) et valeurs EnableScripts/ExecutionPolicy de Windows PowerShell : de mémoire. Cmdlets GroupPolicy non installables ici (syntaxe seule validée) ; affectation $gpo.GpoStatus = 'UserSettingsDisabled' de mémoire (propriété modifiable de l'objet Gpo).
- c05 : Restore-GPO ne restaure pas les liens : de mémoire (documentation GPMC). Filtre WMI Windows 11 « Version LIKE 10.0.2% » : approximation usuelle (couvre build 2xxxx).
- c06 : partages ajoutés sur SRV-FIC01 : Commun, Direction, Exploitation (D:\Partages\<nom>, ABE), Perso$ (D:\Partages\Perso) ; espace de noms de domaine \ad.durand-transports.example\Partages (DomainV2, ABE), serveurs d'espace de noms SRV-FIC01 et SRV-DC01 (racine C:\DFSRoots\Partages partagée « Partages », ce qui rend cohérent le \SRV-FIC01\Partages de m10-c02) ; modèle FSRM Perso-2Go (seuil 85 %), quota souple 100 Go sur Commun, groupe de fichiers Executables-Durand.
- c06 : incohérence relevée : le schéma de m09-c06 dit « j.martin n'est pas membre » du groupe Comptabilité, alors que §10 et m10-c04 le placent à la Comptabilité (GG_Comptabilite). À trancher par l'orchestrateur.
- c06 : durées de cache des références DFS (1 800 s dossier, 300 s racine), horaires par défaut des clichés instantanés (7 h et 12 h en semaine), mode DomainV2 et ABE : de mémoire. Cmdlets DFSN/FSRM/DFSR non installables ici (syntaxe validée seulement) ; noms des paramètres (-EnableAccessBasedEnumeration, -SoftLimit, -IncludeGroup, -Active, variables [Quota Path] et [Quota Threshold]) de mémoire.
- c06 : DFSR à Grenoble présenté comme hypothèse (« si l'agence recevait un serveur ») sans nommer de serveur.

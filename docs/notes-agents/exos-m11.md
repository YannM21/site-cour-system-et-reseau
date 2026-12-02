# Notes de l'agent exercices m11

## Méthode de contrôle
- Chaque fichier : `node --check`, `node tools/validate.js m11`, script maison (scratchpad) : répartition des bonnes réponses, nombre de bonnes réponses strictement les plus longues, blocs `lang-bash` décodés passés à `bash -n`, blocs `lang-powershell` décodés passés à l'analyseur de Windows PowerShell 5.1. Pas de VirtualBox, de Docker, d'Hyper-V ni de Proxmox sur la machine : commandes de ces outils vérifiées de mémoire et contre la documentation officielle, formulées prudemment.

## m11-c01
- Sortie `Get-ComputerInfo -Property "HyperV*"` de la machine B (hyperviseur actif, champs vides) : exécution réelle. Machine A (valeurs True/False) : exemple représentatif, mêmes noms de propriétés.
- Message `ls: impossible d'accéder à '/dev/kvm': Aucun fichier ou dossier de ce type` (coreutils en français) et ligne `%Cpu(s)` de top (format à point décimal) : exemples représentatifs.
- TP : libellé VirtualBox « Paravirtualized Network (virtio-net) » cité en anglais avec mention « selon la langue » ; carte par défaut Intel 82540EM (PRO/1000 MT Desktop) de mémoire ; le fichier VDI ne rétrécit pas après suppression dans l'invité (comportement connu, non exécuté ici).
- Ajout au référentiel : VM de TP `DEB-TEST` (déjà utilisée en m11-c04 par le rédacteur) ; exercice 3 : volume D: de SRV-HV01 de 3 000 Go et tailles de disques fictives ; exercice 5 : VM RDS de l'agence demandée par un prestataire (sans nom).

## m11-c02
- Module Hyper-V absent de la machine : noms de cmdlets et de paramètres repris du cours ; blocs PowerShell validés par l'analyseur 5.1 (18 blocs, 0 erreur), non exécutés.
- Exercice 4 : nécessité de `Set-VMKeyProtector` avant `Enable-VMTPM` déduite de l'ordre du cours et de la documentation Microsoft (de mémoire) ; `New-VM` qui échoue si le commutateur nommé n'existe pas : de mémoire.
- TP : écran de refus du chargeur Debian avec le modèle Secure Boot par défaut décrit sans citer le message exact ; paquet Debian `hyperv-daemons` (démon VSS pour le gel du système de fichiers, nécessaire aux points de contrôle de production d'un invité Linux) : ajout hors cours, de mémoire ; renommage et suppression de la copie faits dans le Gestionnaire Hyper-V (Rename-VM / Remove-VM non vus dans le cours).
- Ajouts au référentiel : VM de laboratoire `PC-SIE-002`, copie `SRV-LNX01-COPIE`, dossier `D:\Hyper-V\Copie`, script `Controle-HyperV.ps1`.
- Cours, remarque mineure : le Default Switch « change de plage d'adresses à chaque redémarrage de l'hôte » est un peu absolu (« peut changer » serait plus juste).

## m11-c03
- Commandes `qm create`, `pct create`, `pveam`, `vzdump`, `pvesm`, `lvs` reprises du cours ; `bash -n` OK (sauf le bloc du TP contenant le marqueur `<nom-du-modele-releve>`, volontaire). `ip=dhcp` pour `pct --net0` : valeur documentée dans le manuel pct (de mémoire), absente du cours. Restauration d'une sauvegarde depuis l'interface : hors cours, décrite par les menus.
- Sorties `pvesm status` / `lvs` de l'exercice 3 : exemple représentatif (chiffres calculés pour 91,84 %).
- Exercice 5 : société fictive Bâtiplus, VM `SRV-ERP01` ; consolidation des deltas orphelins reprise du cas réel du cours.
- TP : Proxmox VE 9 dans une VM Hyper-V `LAB-PVE01` sur commutateur externe (adresse du réseau domestique de l'apprenant) ; Secure Boot avec le modèle MicrosoftUEFICertificateAuthority (Proxmox VE prend en charge Secure Boot depuis la 8.1, de mémoire) ; dépôt Ceph entreprise éventuellement présent : formulé prudemment.
- Ajouts au référentiel : VM 140 SRV-SUP01, conteneur 121 `ct-dns01` 10.10.10.62, stockage `sauvegardes`, FQDN `lab-pve01.ad.durand-transports.example`.

## m11-c04
- Commandes VBoxManage, Hyper-V (Set-VMNetworkAdapterVlan, New-NetNat) et qm reprises du cours ; analyseur 5.1 et `bash -n` : 0 erreur. VBoxManage non installé ici : `showvminfo --machinereadable` (clés `nicN`, `intnetN`, `macaddressN`) et `startvm --type headless` hors cours, de mémoire ; repli `--natnetwork2` cité si `--nat-network2` est refusé.
- TP : noms d'interfaces `enp0s3`/`enp0s8` sous VirtualBox (de mémoire, à vérifier par `ip -br link`, dit dans le TP) ; fichier de différenciation dans le dossier `Snapshots` de la VM ; comportement de VirtualBox à la suppression d'un instantané dont dépend un clone lié laissé à l'observation (non affirmé).
- Exercice 3 : commande Cisco `switchport trunk allowed vlan add 20` (m07-c03) avec noms d'interfaces Gi0/1-2 indicatifs ; sortie Get-VMNetworkAdapterVlan de SRV-IMP01 : exemple représentatif (nom fictif SRV-IMP01 ajouté).
- Ajouts au référentiel : SRV-IMP01 (VLAN 20), SRV-WEB03/04/05 (VM 112, 10.10.10.63), LAB-LNX02 en 10.10.10.31 sur LAB (VirtualBox) et VM 151 (Proxmox).

## m11-c05
- Docker absent de la machine : commandes reprises du cours ; `bash -n` OK sur 17 blocs. Hors cours, de mémoire : `docker exec ... psql -U postgres -c`, `docker ps --format "table {{.Names}}\t{{.Ports}}"`, `docker stats --no-stream`, `sudo iptables -t nat -L DOCKER -n` (chaîne DOCKER de la table nat, présentation variable selon la version : dit dans le TP), `ss -tlnp`, `pg_dump` pour la sauvegarde.
- `daemon.json` : clés `bip` (adresse de passerelle avec masque) et `default-address-pools` (`base`, `size`) de mémoire ; plages 10.250.0.1/24 et 10.251.0.0/16 choisies hors du plan de Transports Durand (ajout au référentiel).
- Sortie `docker ps -a` de l'exercice 2 (statut `Restarting (1) 8 seconds ago`, `Exited (0)`) : exemple représentatif.
- Compose préfixe le volume par le nom du projet (`outil-test_pgdata`) : comportement connu, non exécuté.
- Cours, remarque : le bloc « Mettre à jour l'image » (section 4) supprime et recrée le conteneur sans `docker pull postgres:17` préalable ; la recréation réutilise l'image locale. Correction proposée : ajouter `docker pull postgres:17` en tête du bloc (l'exercice 3 le fait).
- Ajout : avertissement sur la migration de version majeure PostgreSQL (fichiers de données non compatibles) dans l'exercice 3.

## m11-c06
- 4 exercices, 10 questions, TP sans compte cloud (tableur, script PowerShell vérifié par Get-Help, procédure de départ, grille de choix). Blocs PowerShell : analyseur 5.1 OK, non exécutés (pas de locataire). `Install-Module Microsoft.Graph.Users -Scope CurrentUser` et invite NuGet/PSGallery sous Windows PowerShell 5.1 : de mémoire.
- Tarif horaire de 0,10 € explicitement hypothétique (repris du cours) ; calculs vérifiés (73 €, 22 €, économie 3 060 €/an pour cinq VM).
- Cours, remarque : le prérequis « Notions de sécurité et de MFA (m13-c01) » renvoie à un module postérieur ; proposition : le reformuler en « notions de MFA (vues en m13-c01, non indispensables ici) » ou le retirer.

## m11-projet
- Architecture choisie : deux réseaux internes VirtualBox `LAB` (10.10.10.0/24) et `LAB-USERS` (10.10.20.0/24, nouveau nom ajouté au référentiel) reliés par une VM routeur `RT-LAB01` (Debian 13, passerelles .254, NAT nftables vers la carte NAT VirtualBox) ; les TP antérieurs plaçaient le poste dans 10.10.10.0/24 faute de routeur, le projet reproduit au contraire le VLAN 20. PC-SIE-012 en adresse fixe 10.10.20.117 (adresse habituelle du bail, rappelé dans le contexte). Modèle `TPL-DEB13`, clone `LAB-LNX02` 10.10.10.31, instantané `socle-2026-11`.
- Syntaxe nftables reprise de m06-c05 (`priority srcnat`, `masquerade`) ; noms `enp0s3/8/9` à vérifier (dit dans le corrigé). `VBoxManage clonevm` sans `--options=Link` = clone complet (mode par défaut, de mémoire, hors cours).
- Dimensionnement : 9 Go de VM sur 16 Go (marge 7 Go), 13 Go sur 32 Go (+ SRV-DC02 et SRV-DOCK01 = 19 Go, marge 13 Go) ; occupations disque « ordre de grandeur » à remplacer par les mesures.
- `Add-DnsServerForwarder`, `Add-DnsServerResourceRecordA`, `Add-Computer -NewName` : de mémoire (module DnsServer et cmdlet Add-Computer de Windows PowerShell 5.1), analyseur 5.1 OK. Refus de l'écho ICMP entrant par défaut sur Windows Server : formulé « échec possible ».
- Nuance documentée : restauration groupée de toutes les VM du laboratoire acceptable (prises à l'arrêt au même instant), contrairement à la restauration isolée d'un contrôleur de domaine.

## Bilan
- `node tools/validate.js m11 --strict` : 0 erreur ; 29 exercices, 80 questions, 6 TP, projet sur 20 points. Bonnes réponses strictement les plus longues : 1 au plus par quiz après rééquilibrage (4 pour c02).

# PLAN.md — Site cours systèmes et réseaux

> Statuts : [ ] à faire · [~] en cours · [x] rédigé · [R] relu et validé
> Un chapitre est [x] quand son cours ET ses exercices (exos, quiz, TP) passent `node tools/validate.js mXX`.
> [~] = cours valide, exercices à faire. Identifiants figés `mXX-cYY` (repris par content/manifest.js et contrôlés par le validateur).
> Mettre à jour à chaque chapitre terminé.

## m01 — Matériel et architecture des ordinateurs (Débutant)
- [R] m01-c01 — Les composants d'un ordinateur (2 h) — chapitre modèle
- [R] m01-c02 — Processeur, mémoire et stockage en détail (2 h 30)
- [R] m01-c03 — Démarrage : BIOS/UEFI, POST, MBR/GPT (2 h)
- [R] m01-c04 — Périphériques, pilotes et diagnostic matériel (2 h)
- [R] m01-c05 — Serveurs, RAID et salle serveur (2 h 30)
- [R] Projet de synthèse — Diagnostiquer et chiffrer le renouvellement d'un parc

## m02 — Windows client (Débutant)
- [R] m02-c01 — Installer et déployer Windows 11 (2 h 30)
- [R] m02-c02 — Comptes, UAC, droits NTFS et partages (2 h 30)
- [R] m02-c03 — Outils d'administration (MMC, services, observateur d'événements) (2 h 30)
- [R] m02-c04 — Registre, mises à jour et maintenance (2 h)
- [R] m02-c05 — Dépannage Windows (démarrage, profils, performances) (2 h 30)
- [R] Projet de synthèse — Préparer un poste standardisé pour un nouvel arrivant

## m03 — Linux (Débutant → Intermédiaire)
- [R] m03-c01 — Découvrir Linux : distributions et installation (2 h)
- [R] m03-c02 — Arborescence, fichiers et commandes de base (2 h 30)
- [R] m03-c03 — Utilisateurs, groupes et permissions (2 h 30)
- [R] m03-c04 — Paquets, services systemd et journaux (2 h 30)
- [R] m03-c05 — Processus, disques, partitions et montages (3 h)
- [R] m03-c06 — SSH et administration à distance (2 h 30)
- [R] Projet de synthèse — Mettre en service un serveur Linux d'équipe

## m04 — Ligne de commande et scripting (Intermédiaire)
- [R] m04-c01 — Bash : variables, redirections et pipes (2 h 30)
- [R] m04-c02 — Scripts Bash : conditions, boucles, fonctions, cron (3 h)
- [R] m04-c03 — PowerShell : cmdlets, objets et pipeline (2 h 30)
- [R] m04-c04 — Scripts PowerShell : automatiser l'administration (3 h)
- [R] m04-c05 — Bonnes pratiques de scripting et planification (2 h)
- [R] Projet de synthèse — Script d'inventaire et de rapport quotidien

## m05 — Fondamentaux réseaux : OSI et TCP/IP (Débutant)
- [R] m05-c01 — Qu'est-ce qu'un réseau ? Topologies et équipements (2 h)
- [R] m05-c02 — Le modèle OSI (2 h 30)
- [R] m05-c03 — Le modèle TCP/IP et l'encapsulation (2 h)
- [R] m05-c04 — Ethernet, adresses MAC et ARP (2 h)
- [R] m05-c05 — TCP, UDP et ports (2 h 30)
- [R] m05-c06 — Câblage, fibre et Wi-Fi (2 h)
- [R] Projet de synthèse — Analyser une capture Wireshark d'une connexion web

## m06 — Adressage IP et sous-réseaux (Intermédiaire)
- [R] m06-c01 — IPv4 : binaire, structure, adresses privées et publiques (2 h 30)
- [R] m06-c02 — Masques et notation CIDR (2 h)
- [R] m06-c03 — Découpage en sous-réseaux (3 h)
- [R] m06-c04 — VLSM et plan d'adressage d'entreprise (2 h 30)
- [R] m06-c05 — NAT et PAT (2 h)
- [R] m06-c06 — IPv6 : les bases (2 h)
- [R] Projet de synthèse — Plan d'adressage complet d'une PME multi-sites

## m07 — Commutation et VLAN (Intermédiaire)
- [R] m07-c01 — Fonctionnement d'un switch et table MAC (2 h)
- [R] m07-c02 — Configuration de base d'un switch Cisco IOS (2 h 30)
- [R] m07-c03 — VLAN, 802.1Q et trunks (3 h)
- [R] m07-c04 — Spanning Tree (STP/RSTP) (2 h)
- [R] m07-c05 — Agrégation de liens et sécurité des ports (2 h 30)
- [R] Projet de synthèse — Segmenter le réseau d'une PME en VLAN

## m08 — Routage (Intermédiaire → Junior avancé)
- [R] m08-c01 — Principes du routage et table de routage (2 h)
- [R] m08-c02 — Routage statique (2 h 30)
- [R] m08-c03 — Routage inter-VLAN (2 h 30)
- [R] m08-c04 — Routage dynamique : OSPF (3 h)
- [R] m08-c05 — Listes de contrôle d'accès (ACL) (2 h)
- [R] Projet de synthèse — Interconnecter deux sites et filtrer les flux

## m09 — Services réseau : DNS, DHCP et infrastructure (Intermédiaire)
- [R] m09-c01 — DNS : principes et résolution (2 h 30)
- [R] m09-c02 — Zones et enregistrements DNS (2 h 30)
- [R] m09-c03 — Mettre en œuvre un serveur DNS (Windows et BIND) (2 h 30)
- [R] m09-c04 — DHCP : principes et processus DORA (2 h)
- [R] m09-c05 — Serveur DHCP, réservations et relais (2 h 30)
- [R] m09-c06 — NTP, partage de fichiers (SMB/NFS) et impression (2 h)
- [R] Projet de synthèse — Services d'infrastructure d'une agence

## m10 — Windows Server et Active Directory (Intermédiaire → Junior avancé)
- [R] m10-c01 — Windows Server : éditions, installation, rôles, Server Core (2 h 30)
- [R] m10-c02 — Active Directory : concepts (domaine, forêt, DC, schéma) (2 h 30)
- [R] m10-c03 — Créer un domaine et joindre des postes (2 h 30)
- [R] m10-c04 — Utilisateurs, groupes, UO et méthode AGDLP (3 h)
- [R] m10-c05 — Stratégies de groupe (GPO) (3 h)
- [R] m10-c06 — Serveur de fichiers, DFS et quotas (2 h)
- [R] m10-c07 — Maintenance AD : rôles FSMO, réplication, dépannage (2 h 30)
- [R] Projet de synthèse — Déployer l'annuaire d'une PME de 50 salariés

## m11 — Virtualisation et conteneurs (Intermédiaire)
- [R] m11-c01 — Concepts de virtualisation et hyperviseurs (2 h)
- [R] m11-c02 — Hyper-V en pratique (2 h 30)
- [R] m11-c03 — Proxmox VE et VMware ESXi (2 h 30)
- [R] m11-c04 — Réseaux virtuels, snapshots et modèles (2 h)
- [R] m11-c05 — Conteneurs et Docker : les bases (2 h)
- [R] m11-c06 — Introduction au cloud (IaaS, PaaS, SaaS) (1 h)
- [R] Projet de synthèse — Construire le laboratoire virtuel du parcours

## m12 — Sauvegarde et continuité d'activité (Intermédiaire)
- [R] m12-c01 — Stratégie de sauvegarde : 3-2-1, RPO et RTO (2 h)
- [R] m12-c02 — Types de sauvegarde et supports (2 h)
- [R] m12-c03 — Outils : Windows Server Backup, rsync, solutions d'entreprise (2 h 30)
- [R] m12-c04 — Restauration, PRA et PCA (2 h 30)
- [R] Projet de synthèse — Politique de sauvegarde et test de restauration

## m13 — Sécurité des systèmes et réseaux (Intermédiaire → Junior avancé)
- [R] m13-c01 — Principes de sécurité et panorama des menaces (2 h)
- [R] m13-c02 — Durcissement des postes et serveurs (2 h 30)
- [R] m13-c03 — Pare-feu, DMZ et filtrage (2 h 30)
- [R] m13-c04 — Chiffrement, certificats, PKI et VPN (3 h)
- [R] m13-c05 — Gestion des identités, mots de passe et MFA (2 h)
- [R] m13-c06 — Réponse à incident et cadre réglementaire (RGPD, ANSSI) (2 h 30)
- [R] Projet de synthèse — Audit de sécurité et plan de remédiation

## m14 — Supervision et journalisation (Intermédiaire)
- [R] m14-c01 — Pourquoi superviser ? Principes et indicateurs (1 h 30)
- [R] m14-c02 — SNMP et syslog (2 h)
- [R] m14-c03 — Outils de supervision (Zabbix, Centreon, Nagios) (2 h 30)
- [R] m14-c04 — Alertes, tableaux de bord et centralisation des journaux (2 h)
- [R] Projet de synthèse — Superviser l'infrastructure du laboratoire

## m15 — Dépannage méthodique et support (Intermédiaire → Junior avancé)
- [R] m15-c01 — Méthodologie de dépannage (2 h)
- [R] m15-c02 — Dépannage réseau couche par couche (2 h 30)
- [R] m15-c03 — La boîte à outils du diagnostic (2 h)
- [R] m15-c04 — ITIL, ticketing et communication avec l'utilisateur (2 h)
- [R] m15-c05 — Études de cas réels (2 h 30)
- [R] Projet de synthèse — Traiter une file de 10 tickets réalistes

## Examen final (3 h)
- [R] content/examen/examen-final.js — 60 questions couvrant les 15 modules + 3 cas pratiques, seuil 70 %

## Ordre pédagogique (justification)
Matériel → OS (Windows, Linux) → ligne de commande (outil transversal) → réseau (OSI → IP → L2 → L3) → services (DNS/DHCP) → Active Directory (qui dépend de DNS) → virtualisation → sauvegarde → sécurité → supervision → dépannage (synthèse de tout le reste).

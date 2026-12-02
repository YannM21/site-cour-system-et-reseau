/* Manifeste du parcours — source unique des modules et chapitres (miroir de PLAN.md).
   Seul l'orchestrateur modifie ce fichier. */
window.COURSE_MANIFEST = {
  titre: "Parcours Systèmes & Réseaux",
  sousTitre: "Du grand débutant au technicien junior avancé",
  modules: [
    { id: "m01", titre: "Matériel et architecture des ordinateurs", niveau: "Débutant",
      description: "Comprendre ce qu'il y a dans un PC et un serveur, comment il démarre et comment diagnostiquer une panne matérielle.",
      projet: "Diagnostiquer et chiffrer le renouvellement d'un parc",
      chapitres: [
        { id: "m01-c01", titre: "Les composants d'un ordinateur", duree: "2 h" },
        { id: "m01-c02", titre: "Processeur, mémoire et stockage en détail", duree: "2 h 30" },
        { id: "m01-c03", titre: "Démarrage : BIOS/UEFI, POST, MBR/GPT", duree: "2 h" },
        { id: "m01-c04", titre: "Périphériques, pilotes et diagnostic matériel", duree: "2 h" },
        { id: "m01-c05", titre: "Serveurs, RAID et salle serveur", duree: "2 h 30" }
      ] },
    { id: "m02", titre: "Windows client", niveau: "Débutant",
      description: "Installer, administrer, maintenir et dépanner un poste Windows 11 en entreprise.",
      projet: "Préparer un poste standardisé pour un nouvel arrivant",
      chapitres: [
        { id: "m02-c01", titre: "Installer et déployer Windows 11", duree: "2 h 30" },
        { id: "m02-c02", titre: "Comptes, UAC, droits NTFS et partages", duree: "2 h 30" },
        { id: "m02-c03", titre: "Outils d'administration (MMC, services, observateur d'événements)", duree: "2 h 30" },
        { id: "m02-c04", titre: "Registre, mises à jour et maintenance", duree: "2 h" },
        { id: "m02-c05", titre: "Dépannage Windows (démarrage, profils, performances)", duree: "2 h 30" }
      ] },
    { id: "m03", titre: "Linux", niveau: "Débutant → Intermédiaire",
      description: "Installer et administrer un serveur Linux : fichiers, droits, paquets, services, disques et SSH.",
      projet: "Mettre en service un serveur Linux d'équipe",
      chapitres: [
        { id: "m03-c01", titre: "Découvrir Linux : distributions et installation", duree: "2 h" },
        { id: "m03-c02", titre: "Arborescence, fichiers et commandes de base", duree: "2 h 30" },
        { id: "m03-c03", titre: "Utilisateurs, groupes et permissions", duree: "2 h 30" },
        { id: "m03-c04", titre: "Paquets, services systemd et journaux", duree: "2 h 30" },
        { id: "m03-c05", titre: "Processus, disques, partitions et montages", duree: "3 h" },
        { id: "m03-c06", titre: "SSH et administration à distance", duree: "2 h 30" }
      ] },
    { id: "m04", titre: "Ligne de commande et scripting", niveau: "Intermédiaire",
      description: "Automatiser les tâches d'administration avec Bash et PowerShell.",
      projet: "Script d'inventaire et de rapport quotidien",
      chapitres: [
        { id: "m04-c01", titre: "Bash : variables, redirections et pipes", duree: "2 h 30" },
        { id: "m04-c02", titre: "Scripts Bash : conditions, boucles, fonctions, cron", duree: "3 h" },
        { id: "m04-c03", titre: "PowerShell : cmdlets, objets et pipeline", duree: "2 h 30" },
        { id: "m04-c04", titre: "Scripts PowerShell : automatiser l'administration", duree: "3 h" },
        { id: "m04-c05", titre: "Bonnes pratiques de scripting et planification", duree: "2 h" }
      ] },
    { id: "m05", titre: "Fondamentaux réseaux : OSI et TCP/IP", niveau: "Débutant",
      description: "Les modèles en couches, Ethernet, ARP, TCP/UDP et les supports physiques.",
      projet: "Analyser une capture Wireshark d'une connexion web",
      chapitres: [
        { id: "m05-c01", titre: "Qu'est-ce qu'un réseau ? Topologies et équipements", duree: "2 h" },
        { id: "m05-c02", titre: "Le modèle OSI", duree: "2 h 30" },
        { id: "m05-c03", titre: "Le modèle TCP/IP et l'encapsulation", duree: "2 h" },
        { id: "m05-c04", titre: "Ethernet, adresses MAC et ARP", duree: "2 h" },
        { id: "m05-c05", titre: "TCP, UDP et ports", duree: "2 h 30" },
        { id: "m05-c06", titre: "Câblage, fibre et Wi-Fi", duree: "2 h" }
      ] },
    { id: "m06", titre: "Adressage IP et sous-réseaux", niveau: "Intermédiaire",
      description: "Maîtriser IPv4, le calcul de sous-réseaux, VLSM, NAT et les bases d'IPv6.",
      projet: "Plan d'adressage complet d'une PME multi-sites",
      chapitres: [
        { id: "m06-c01", titre: "IPv4 : binaire, structure, adresses privées et publiques", duree: "2 h 30" },
        { id: "m06-c02", titre: "Masques et notation CIDR", duree: "2 h" },
        { id: "m06-c03", titre: "Découpage en sous-réseaux", duree: "3 h" },
        { id: "m06-c04", titre: "VLSM et plan d'adressage d'entreprise", duree: "2 h 30" },
        { id: "m06-c05", titre: "NAT et PAT", duree: "2 h" },
        { id: "m06-c06", titre: "IPv6 : les bases", duree: "2 h" }
      ] },
    { id: "m07", titre: "Commutation et VLAN", niveau: "Intermédiaire",
      description: "Configurer des commutateurs, segmenter en VLAN, éviter les boucles et sécuriser les ports.",
      projet: "Segmenter le réseau d'une PME en VLAN",
      chapitres: [
        { id: "m07-c01", titre: "Fonctionnement d'un switch et table MAC", duree: "2 h" },
        { id: "m07-c02", titre: "Configuration de base d'un switch Cisco IOS", duree: "2 h 30" },
        { id: "m07-c03", titre: "VLAN, 802.1Q et trunks", duree: "3 h" },
        { id: "m07-c04", titre: "Spanning Tree (STP/RSTP)", duree: "2 h" },
        { id: "m07-c05", titre: "Agrégation de liens et sécurité des ports", duree: "2 h 30" }
      ] },
    { id: "m08", titre: "Routage", niveau: "Intermédiaire → Junior avancé",
      description: "Faire communiquer des réseaux : routage statique, inter-VLAN, OSPF et ACL.",
      projet: "Interconnecter deux sites et filtrer les flux",
      chapitres: [
        { id: "m08-c01", titre: "Principes du routage et table de routage", duree: "2 h" },
        { id: "m08-c02", titre: "Routage statique", duree: "2 h 30" },
        { id: "m08-c03", titre: "Routage inter-VLAN", duree: "2 h 30" },
        { id: "m08-c04", titre: "Routage dynamique : OSPF", duree: "3 h" },
        { id: "m08-c05", titre: "Listes de contrôle d'accès (ACL)", duree: "2 h" }
      ] },
    { id: "m09", titre: "Services réseau : DNS, DHCP et infrastructure", niveau: "Intermédiaire",
      description: "Comprendre, installer et dépanner DNS, DHCP, NTP et le partage de fichiers.",
      projet: "Services d'infrastructure d'une agence",
      chapitres: [
        { id: "m09-c01", titre: "DNS : principes et résolution", duree: "2 h 30" },
        { id: "m09-c02", titre: "Zones et enregistrements DNS", duree: "2 h 30" },
        { id: "m09-c03", titre: "Mettre en œuvre un serveur DNS (Windows et BIND)", duree: "2 h 30" },
        { id: "m09-c04", titre: "DHCP : principes et processus DORA", duree: "2 h" },
        { id: "m09-c05", titre: "Serveur DHCP, réservations et relais", duree: "2 h 30" },
        { id: "m09-c06", titre: "NTP, partage de fichiers (SMB/NFS) et impression", duree: "2 h" }
      ] },
    { id: "m10", titre: "Windows Server et Active Directory", niveau: "Intermédiaire → Junior avancé",
      description: "Déployer et administrer un domaine Active Directory, ses objets et ses stratégies de groupe.",
      projet: "Déployer l'annuaire d'une PME de 50 salariés",
      chapitres: [
        { id: "m10-c01", titre: "Windows Server : éditions, installation, rôles, Server Core", duree: "2 h 30" },
        { id: "m10-c02", titre: "Active Directory : concepts (domaine, forêt, DC, schéma)", duree: "2 h 30" },
        { id: "m10-c03", titre: "Créer un domaine et joindre des postes", duree: "2 h 30" },
        { id: "m10-c04", titre: "Utilisateurs, groupes, UO et méthode AGDLP", duree: "3 h" },
        { id: "m10-c05", titre: "Stratégies de groupe (GPO)", duree: "3 h" },
        { id: "m10-c06", titre: "Serveur de fichiers, DFS et quotas", duree: "2 h" },
        { id: "m10-c07", titre: "Maintenance AD : rôles FSMO, réplication, dépannage", duree: "2 h 30" }
      ] },
    { id: "m11", titre: "Virtualisation et conteneurs", niveau: "Intermédiaire",
      description: "Hyperviseurs, Hyper-V, Proxmox, réseaux virtuels, Docker et notions de cloud.",
      projet: "Construire le laboratoire virtuel du parcours",
      chapitres: [
        { id: "m11-c01", titre: "Concepts de virtualisation et hyperviseurs", duree: "2 h" },
        { id: "m11-c02", titre: "Hyper-V en pratique", duree: "2 h 30" },
        { id: "m11-c03", titre: "Proxmox VE et VMware ESXi", duree: "2 h 30" },
        { id: "m11-c04", titre: "Réseaux virtuels, snapshots et modèles", duree: "2 h" },
        { id: "m11-c05", titre: "Conteneurs et Docker : les bases", duree: "2 h" },
        { id: "m11-c06", titre: "Introduction au cloud (IaaS, PaaS, SaaS)", duree: "1 h" }
      ] },
    { id: "m12", titre: "Sauvegarde et continuité d'activité", niveau: "Intermédiaire",
      description: "Concevoir une stratégie de sauvegarde, la mettre en œuvre et prouver qu'on sait restaurer.",
      projet: "Politique de sauvegarde et test de restauration",
      chapitres: [
        { id: "m12-c01", titre: "Stratégie de sauvegarde : 3-2-1, RPO et RTO", duree: "2 h" },
        { id: "m12-c02", titre: "Types de sauvegarde et supports", duree: "2 h" },
        { id: "m12-c03", titre: "Outils : Windows Server Backup, rsync, solutions d'entreprise", duree: "2 h 30" },
        { id: "m12-c04", titre: "Restauration, PRA et PCA", duree: "2 h 30" }
      ] },
    { id: "m13", titre: "Sécurité des systèmes et réseaux", niveau: "Intermédiaire → Junior avancé",
      description: "Menaces, durcissement, pare-feu, chiffrement, identités et réponse à incident.",
      projet: "Audit de sécurité et plan de remédiation",
      chapitres: [
        { id: "m13-c01", titre: "Principes de sécurité et panorama des menaces", duree: "2 h" },
        { id: "m13-c02", titre: "Durcissement des postes et serveurs", duree: "2 h 30" },
        { id: "m13-c03", titre: "Pare-feu, DMZ et filtrage", duree: "2 h 30" },
        { id: "m13-c04", titre: "Chiffrement, certificats, PKI et VPN", duree: "3 h" },
        { id: "m13-c05", titre: "Gestion des identités, mots de passe et MFA", duree: "2 h" },
        { id: "m13-c06", titre: "Réponse à incident et cadre réglementaire (RGPD, ANSSI)", duree: "2 h 30" }
      ] },
    { id: "m14", titre: "Supervision et journalisation", niveau: "Intermédiaire",
      description: "Surveiller l'infrastructure, centraliser les journaux et alerter avant l'utilisateur.",
      projet: "Superviser l'infrastructure du laboratoire",
      chapitres: [
        { id: "m14-c01", titre: "Pourquoi superviser ? Principes et indicateurs", duree: "1 h 30" },
        { id: "m14-c02", titre: "SNMP et syslog", duree: "2 h" },
        { id: "m14-c03", titre: "Outils de supervision (Zabbix, Centreon, Nagios)", duree: "2 h 30" },
        { id: "m14-c04", titre: "Alertes, tableaux de bord et centralisation des journaux", duree: "2 h" }
      ] },
    { id: "m15", titre: "Dépannage méthodique et support", niveau: "Intermédiaire → Junior avancé",
      description: "Une méthode, des outils et des réflexes pour résoudre les incidents et communiquer avec les utilisateurs.",
      projet: "Traiter une file de 10 tickets réalistes",
      chapitres: [
        { id: "m15-c01", titre: "Méthodologie de dépannage", duree: "2 h" },
        { id: "m15-c02", titre: "Dépannage réseau couche par couche", duree: "2 h 30" },
        { id: "m15-c03", titre: "La boîte à outils du diagnostic", duree: "2 h" },
        { id: "m15-c04", titre: "ITIL, ticketing et communication avec l'utilisateur", duree: "2 h" },
        { id: "m15-c05", titre: "Études de cas réels", duree: "2 h 30" }
      ] }
  ]
};

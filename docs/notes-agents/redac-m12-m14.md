# Notes du rédacteur m12 (c03, c04) et m14 (c03, c04)

## m12-c03 — Outils de sauvegarde

### Ajouts au référentiel (hors §10)
- SRV-SAV01 : non membre du domaine, SSH accepté seulement depuis le VLAN 99 ADMIN ; il **tire** les données (mode pull).
- Arborescence du dépôt : `/srv/sauvegardes/srv-lnx01/` (script rsync --link-dest, lien `dernier`), `/srv/sauvegardes/rsnapshot/` (rsnapshot, niveaux `quotidien` 14, `hebdo` 5, `mensuel` 12).
- Clé SSH dédiée `/root/.ssh/id_sauvegarde` (ed25519) sur SRV-SAV01 ; compte `sauvegarde` (lecture seule sur `/srv/tournees`) sur SRV-LNX01.
- Données applicatives de SRV-LNX01 : `/srv/tournees` (exports `pg_dump` dans `/srv/tournees/exports`), configuration `/etc/nginx`.
- Volume `E:` réservé à WSB sur SRV-FIC01, SRV-DC01, SRV-DC02 (disque virtuel dédié).
- Fichier restauré d'exemple : `D:\Partages\Compta\factures-fournisseurs.xlsx`, restauré dans `D:\Restaurations`.
- Copie 3 : dépôt restic `s3:https://s3.hebergeur.example/durand-sauvegardes`, variables dans `/root/restic.env`, mot de passe dans `/root/.restic-motdepasse`.
- Option retenue pour les VM : Veeam (Community Edition suffit pour ≤ 10 instances), référentiel sur SRV-SAV01.
- Script de contrôle `Contrôle-SauvegardeWSB.ps1` (exit 0 / 2, seuil 26 h).

### Vérifié dans la documentation officielle
- wbadmin start backup (Microsoft Learn) : -allCritical, -vssFull/-vssCopy (copie par défaut), -quiet ; **un partage distant écrase la sauvegarde précédente** (Remarks).
- wbadmin start systemstatebackup -backupTarget:<volume> [-quiet].
- wbadmin start recovery : -version MM/DD/YYYY-HH:MM, -itemType Volume|App|File, -recursive, -overwrite Overwrite|CreateCopy|Skip.
- Événements Microsoft-Windows-Backup 4 (succès) et 5 (échec) : documentés pour 2008/2008 R2, supposés identiques depuis.
- rsync(1) : -a = -rlptgoD (sans -H -A -X) ; --link-dest relatif = relatif au dossier de destination ; codes 0, 23, 24, 30.
- Debian 13 : rsnapshot 1.5.1, borgbackup 1.4.0, restic 0.18.0.
- Veeam B&R 13 disponible le 19/11/2025 ; Community Edition 10 instances (doc 13.0.2).
- PBS 4.0 sorti le 6/8/2025 sur Debian 13 ; S3 en aperçu technologique.

### Testé
- Blocs Bash : bash -n OK ; script rsync exécuté avec un rsync simulé : codes 0 et 24 acceptés, 23 renvoyé.
- Blocs PowerShell : analyseur Windows PowerShell 5.1 OK (non exécutés : module WindowsServerBackup absent).

### Sorties « exemple représentatif »
- Extrait de `wbadmin get versions` (libellés français supposés).

### Points incertains
- Libellés français exacts de `wbadmin get versions`.
- Emplacement et options de `rrsync` selon la version du paquet rsync de Debian 13 (formulé prudemment dans le cours).
- Propriété `LastBackupResultHR` = 0 en cas de succès (usage courant, non relevé sur machine réelle).
- Rétention Microsoft 365 (14 j extensibles à 30 pour Exchange, 93 j SharePoint/OneDrive) et service Microsoft 365 Backup (2024) : à revérifier, les offres évoluent.
- Combinaison restic + Object Lock : présentée comme à concevoir avec soin, pas comme recette.

## m12-c04 — Restauration, PRA et PCA

### Ajouts au référentiel (hors §10)
- Réseau isolé de test `LAB-RESTAU` (commutateur virtuel privé Hyper-V) ; compte rendu de test n° 2026-11 (testeur adm.dupont, témoin j.martin, VM SRV-FIC01, 45 min).
- Partage « Scans » de SRV-FIC01 (créé en octobre, absent du périmètre : écart du compte rendu d'exemple).
- BIA : planification des tournées (RPO 1 h / RTO 4 h, mode dégradé feuilles de route imprimées), fichiers (4 h / 8 h), suivi des tournées SRV-LNX01 (24 h / 1 jour), comptabilité et paie (24 h / 3 jours). Les deux derniers couples sont des ajouts.
- Ordre de reprise : socle réseau + SRV-HV01 + accès SRV-SAV01 → SRV-DC01 puis DC02 → VM du TMS → SRV-FIC01 → SRV-LNX01, SRV-SUP01. Site de repli possible : agence de Grenoble pour la planification.

### Cas réels cités (de mémoire, détails formulés prudemment)
- Maersk / NotPetya (juin 2017) : DC du Ghana hors ligne (coupure de courant), reconstruction ≈ 10 jours, coût annoncé de plusieurs centaines de millions de dollars (250 à 300 M$ selon l'entreprise).
- CH de Dax (février 2021) : rançongiciel, plusieurs semaines en mode dégradé (« selon les comptes rendus publics »).

### Points incertains
- Aucun bloc de commande dans ce chapitre (rien à exécuter) ; détails DSRM / ntdsutil volontairement renvoyés à m10-c07 (non encore écrit) : vérifier la cohérence quand m10-c07 sera rédigé (corbeille AD, restauration faisant autorité, krbtgt réinitialisé deux fois).

## m14-c03 — Outils de supervision

### Ajouts au référentiel (hors §10)
- Interface web Zabbix : `http://10.10.10.40/zabbix` (Apache, MariaDB) ; fuseau Europe/Paris ; comptes nominatifs (adm.dupont).
- Identités PSK `PSK-SRV-LNX01` (fichier agent `/etc/zabbix/zabbix_agent2.psk`, copie serveur `/etc/zabbix/psk/srv-lnx01.psk`), une clé par hôte.
- Interface SNMP de RT-SIE-01 : 10.10.99.254 (passerelle VLAN 99, cohérent avec `logging source-interface Gi0/0.99` de m14-c02), SNMPv3 `sup-zabbix`, SHA1/AES128.
- Groupes d'hôtes : Serveurs Windows, Serveurs Linux, Réseau siège, Site Grenoble.
- Élément trappeur `sauvegarde.rsnapshot` sur l'hôte SRV-SAV01 (hôtes autorisés 10.10.10.50), déclencheurs `<>0` et `nodata(...,26h)`.
- Fichier témoin de sauvegarde `/srv/sauvegardes/derniere-reussite` ; sonde `check_fraicheur.sh`.
- Interface réseau d'exemple `ens18` dans `net.if.in[ens18]`.

### Vérifié
- Dépôt officiel Zabbix 7.0 : paquets Debian 13 (`zabbix-release_latest_7.0+debian13_all.deb`, dist `trixie`), version courante 7.0.32 ; paquets zabbix-server-mysql, zabbix-frontend-php, zabbix-apache-conf, zabbix-sql-scripts, zabbix-agent2, zabbix-get, zabbix-sender, zabbix-proxy-sqlite3.
- Chemin du schéma relevé dans le paquet : `/usr/share/zabbix-sql-scripts/mysql/server.sql.gz`.
- Exigences 7.0 : MariaDB 10.5 à 13.0, PostgreSQL 13 à 18 (Debian 13 compatible).
- Zabbix 8.0 LTS sortie le 5/11/2026 (communiqué) ; Nagios Core 4.5.14 (août 2026) ; Centreon 25.10 renommé « Infra Monitoring », IT-100 gratuit jusqu'à 100 hôtes.
- Sonde check_fraicheur.sh : bash -n OK et exécutée réellement (codes 0, 1, 2, 3 vérifiés) ; sortie du cours = sortie réelle, chemin du fichier témoin remplacé.

### Sorties « exemple représentatif »
- `zabbix_get` (7.0.32 / 23.418452) ; sortie de `zabbix_sender` (format « processed: 1; failed: 0; ... »).

### Points incertains
- Noms exacts des modèles 7.0 (« Linux by Zabbix agent », « Windows by Zabbix agent », « Cisco IOS by SNMP », « Nginx by Zabbix agent », « Zabbix server health », « ICMP Ping ») : de mémoire, très probables.
- Propriétés MSI de l'agent 2 Windows (SERVER, SERVERACTIVE, HOSTNAME) : formulé prudemment.
- Licence AGPL de Zabbix « depuis la version 7.0 » (passage de GPL v2 à AGPL v3 annoncé pour 7.0) : à revérifier.
- Libellés français des gravités Zabbix (non classé, information, avertissement, moyen, haut, désastre).

## m14-c04 — Alertes, tableaux de bord, centralisation des journaux

### Ajouts au référentiel (hors §10)
- Adresse de groupe `supervision@durand-transports.example` ; fiche d'alerte `SUP-012` (sauvegarde rsnapshot) ; escalade Haut : permanence 0 min → adm.dupont 30 min → direction 2 h.
- Table de routage des gravités (information → tableau de bord ; avertissement → ticket ; moyen → courriel + ticket 2 h ; haut → SMS 30 min ; désastre → appel 15 min).
- rsyslog TLS sur SRV-SUP01 : 10-reception.conf de m14-c02 **modifié** (TCP 514 remplacé par TLS 6514, UDP 514 conservé) ; certificats `/etc/rsyslog.d/tls/ca-durand.pem`, `srv-sup01.pem`, `srv-sup01.key` ; nom `srv-sup01.ad.durand-transports.example` ; fichier de tri `08-tri.conf` → `/var/log/distant/authentification.log`.
- Conservation des journaux : 1 an, compression à 7 jours, script `/usr/local/sbin/purge-journaux.sh`.
- WEF : collecteur de laboratoire SRV-FIC01 (comme m14-c02), GPO `Server=http://SRV-FIC01.ad.durand-transports.example:5985/wsman/SubscriptionManager/WEC,Refresh=60`, abonnement « Securite-DC » ciblant Contrôleurs de domaine + un groupe de serveurs membres.
- Trajectoire : rsyslog + WEF + alertes Zabbix → VM Wazuh ou Graylog → service de surveillance externalisé.

### Vérifié / testé
- Paramètres rsyslog TLS (global DefaultNetstreamDriver*, module imtcp StreamDriver.Name/Mode/Authmode, omfwd StreamDriver/StreamDriverMode/StreamDriverAuthMode/StreamDriverPermittedPeers) relevés dans la documentation officielle (tutoriels tls_cert_server / tls_cert_client).
- Script de purge : bash -n et exécution réelle sur fichiers de test (compression > 7 j, suppression > 365 j) ; blocs PowerShell : analyseur 5.1 OK.

### Points incertains
- Paquet Debian `rsyslog-gnutls` (non cité par la doc rsyslog, connu de Debian).
- Chaîne GPO WEF avec `Refresh=60` : forme issue de la documentation Microsoft sur WEF, non relevée à nouveau.
- Durées CNIL (six mois à un an) et guide ANSSI sur la journalisation : formulés prudemment.
- Licences Elastic (2021 SSPL/Elastic License, AGPL ajoutée en 2024), OpenSearch confié à la Linux Foundation (2024), Graylog stockage OpenSearch ou Data Node : de mémoire.
- Ordre de chargement des fichiers de /etc/rsyslog.d (alphabétique via `$IncludeConfig /etc/rsyslog.d/*.conf`) et refus d'un double chargement du module imtcp : comportement connu, non testé ici.

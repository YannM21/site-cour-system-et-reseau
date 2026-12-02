# Notes de l'agent exercices m14

## m14-c01 (exos)
- Calculs vérifiés par script node (calc-c01.js) : 99,5 % sur 31 j = 223,2 min ; 200 min sur 30 j = 99,54 % ; 99,9 % sur 28 j = 40,32 min, 43 min = 99,89 % ; plage 26 j × 14 h = 21 840 min, 109,2 min autorisées, 90 min = 99,59 % ; chaîne Grenoble 99,20 % (≈ 70 h/an), siège 99,75 % (≈ 22 h/an), lien à 99,9 % → 99,60 % (≈ 35 h/an).
- Testé : blocs Bash du TP `bash -n` OK ; `etat-disque.sh` et le calcul `awk` exécutés réellement sous Git Bash (états WARNING / UNKNOWN, disponibilité 75,00 % sur un journal de 4 lignes).
- Sortie non exécutée : `curl -w '%{http_code} %{time_total}'` donnée comme « du type 200 0.001234 » (forme seulement).
- Ajouts hors §10 : aucune adresse nouvelle ; la VM du TP est en NAT (passerelle VirtualBox 10.0.2.2, valeur par défaut de VirtualBox).
- Point incertain : comportement de `fallocate` sur tmpfs (pris en charge depuis Linux 3.5, non testé sur Debian 13).
- Cours m14-c01 : aucune erreur repérée (tableau des « neuf » recalculé, cas de 97 min sur 44 640 = 99,78 % juste).

## m14-c02 (exos)
- Calculs vérifiés par script (calc-c02.js) : PRI 187/38/86/165/30, 75 (cron err), 189 (local7 notice), 188 (local7 warning) ; timeticks 123456789 = 14 j 6 h 56 min 7,89 s ; retour à zéro d'un compteur 32 bits : 34,4 s à 1 Gbit/s, 343,6 s à 100 Mbit/s, 114,5 s à 300 Mbit/s ; 11 250 000 000 octets en 300 s = 300 Mbit/s.
- Testé : blocs Bash `bash -n` OK.
- Sorties « exemple représentatif » (non exécutées) : snmpwalk sans MIB (`iso.3.6.1.2.1.2.2.1.2.10001 = STRING: "FastEthernet0/1"`, ifIndex 1, 99, 10001, 10002, 10101, 10102 de type Catalyst 2960) ; `Timeticks: (123456789) 14 days, 6:56:07.89` ; `Timeout: No Response from 10.10.10.30.` ; `snmpget: Unknown user name` ; `snmpget: Authentication failure (incorrect password, community or key)` ; ligne `ss -ulnp` (`UNCONN ... 127.0.0.1:161 ... users:(("snmpd",pid=812,fd=6))`).
- Ajouts hors §10 : adresses d'administration SW-SIE-01 10.10.99.1 et SW-SIE-02 10.10.99.2 (reprises des modules précédents) ; Gi0/1 de SW-SIE-01 = lien montant vers SW-SIE-02, Fa0/2 = poste (exercice 1 uniquement) ; fichier `/etc/systemd/journald.conf.d/persistance.conf` ; cartes VirtualBox enp0s3 (NAT) et enp0s8 (LAB) dans le TP.
- Points incertains : `no snmp-server host 10.10.10.40 version 2c public` (forme de suppression d'après la référence des commandes IOS, non testée) ; répertoire de travail rsyslog `/var/spool/rsyslog` sur Debian (`$WorkDirectory` du fichier Debian) ; file disque assistée : les fichiers `vers_sup01*` n'apparaissent que si la file déborde ou à l'arrêt (TP formulé ainsi) ; `Unknown user name` quand rouser existe sans createUser (comportement net-snmp attendu, non testé).
- Cours m14-c02 : aucune erreur repérée (sysUpTime 31470128 = 3 j 15 h 25 min 1,28 s exact ; PRI 187 exact).

## m14-c03 (exos)
- Vérifié dans la documentation officielle Zabbix 7.0 : syntaxe `fonction(/hôte/clé,paramètre)` ; `min(...,5m)>100K` = « toujours au-dessus » ; `nodata(/host/key,sec,<mode>)` renvoie 1 sans donnée, période d'au moins 30 s, évaluée toutes les 30 s environ ; expression de rétablissement pour l'hystérésis ; options `--tls-connect psk --tls-psk-identity --tls-psk-file` de zabbix_get ; PSK de 32 à 512 chiffres hexadécimaux.
- Testé : sonde `check_disque.sh` (exercice 6) `bash -n` puis exécutée réellement sous Git Bash : sorties du corrigé = sorties réelles (WARNING code 1, OK code 0, UNKNOWN code 3, contrôles d'arguments) ; autres blocs Bash `bash -n` OK ; bloc PowerShell (New-NetFirewallRule) : analyseur 5.1 OK.
- Sortie « exemple représentatif » : `ls -l` du fichier PSK (`-rw------- 1 root root 65 nov.  23 09:14`).
- Ajouts hors §10 : hôte de laboratoire SRV-SAV01 simulé par SRV-LNX01 (hôtes autorisés 10.10.10.30) dans le TP ; PC-GRE-001, une imprimante et deux bornes Wi-Fi supervisées à Grenoble (exercice 4) ; élément de test `vfs.fs.size[/mnt/essai,pused]`.
- Points incertains : noms de menus de l'interface 7.0 formulés de façon générique (« configuration des hôtes, collecte de données ») ; macro `{$VFS.FS.PUSED.MAX.WARN}` reprise du cours ; non vérifié si le réglage de chiffrement « connexions depuis l'hôte » s'applique à zabbix_sender (le TP déclare SRV-SAV01 sans chiffrement pour l'éviter) ; un fichier PSK illisible empêche l'agent de démarrer « selon les cas » (formulé prudemment).
- Cours m14-c03 : aucune erreur repérée.

## m14-c04 (exos)
- Calculs vérifiés par script : 2e mercredi de décembre 2026 = 9 décembre (1er décembre = mardi) ; 21 novembre 2026 = samedi ; 40 × 30 Mo = 1,2 Go/j, 438 Go/an, 44 à 88 Go compressés.
- Testé : blocs Bash `bash -n` OK (script de notification, purge, certificats).
- Sortie « exemple représentatif » : lignes sshd au format RFC 3339 de rsyslog (`2026-11-21T02:47:13.512301+01:00 SRV-LNX01 sshd[2231]: Failed password for invalid user admin from 10.10.20.117 port 51234 ssh2`) ; tableau d'événements ForwardedEvents résumé (non issu d'une exécution).
- Ajouts hors §10 : utilisateur Zabbix `tech.permanence` ; type de média de laboratoire « Fichier labo » (script `/usr/lib/zabbix/alertscripts/notification-fichier.sh`, journal `/var/log/zabbix/notifications.log`) ; compte de service fictif `svc-impression` et service malveillant fictif `WinUpdSvc` (exercice 6) ; imprimante `IMP-SIE-COMPTA` (exercice 4) ; CA de laboratoire `ca-durand.pem`/`ca-durand.key` créée sur SRV-SUP01 (à ne pas faire en production, dit implicitement : seule la clé publique est copiée).
- Points incertains : paramètres d'un type de média Script dans Zabbix 7.0 (`{ALERT.SENDTO}`, `{ALERT.SUBJECT}`, `{ALERT.MESSAGE}`) et chemin `AlertScriptsPath=/usr/lib/zabbix/alertscripts` du paquet Debian (à vérifier par le grep proposé dans le TP) ; condition d'opération « événement non acquitté » ; format d'horodatage par défaut des fichiers rsyslog sur Debian 13 ; prise en charge des clés EC P-256 par le pilote gtls (GnuTLS les gère).
- Cours m14-c04 : aucune erreur repérée.

# Notes du rédacteur m09 (c02 à c06)

## Ajouts au référentiel du laboratoire (hors §10)
- Rôle DHCP du siège : hébergé par SRV-DC01 (10.10.10.10), cohérent avec l'exemple `ip helper-address 10.10.10.10` de m08-c03 ; SRV-DC02 partenaire de basculement DHCP (c05).
- Zone publique `durand-transports.example` hébergée chez un prestataire : `ns1` 198.51.100.2, `ns2` 198.51.100.3, apex et `www` 198.51.100.20 (repris de m09-c01), `mail` 198.51.100.25, `vpn` 203.0.113.10 (adresse publique du siège).
- Zones inverses internes : `10.10.10.in-addr.arpa` et `20.10.10.in-addr.arpa`.
- Enregistrements internes : `tournees.ad.durand-transports.example` alias (CNAME) de `srv-lnx01` (application de suivi des tournées) ; `paie` 10.10.10.25 (repris de m09-c01).

## Sorties « exemple représentatif » (non exécutées)
- c02 : sortie `nslookup -type=SOA` sur la zone interne (format relevé réellement sur `example.com` puis transposé).

- c03 : sortie de `named-checkzone` (format connu de BIND, non exécutée ici).
- c03 : redirecteurs DNS fictifs 192.0.2.53 et 198.51.100.53 (« résolveurs du fournisseur d'accès ») ; redirecteur conditionnel `partenaire-logistique.example` vers 192.0.2.10 ; VM de labo BIND reprenant SRV-LNX01 (10.10.10.30), primaire d'une copie de la zone publique et résolveur.
- c04 : extrait `ipconfig /all` (libellés relevés réellement sur Windows 11 français, valeurs transposées ; les dates sont en anglais sur la machine de test, écrites en français dans le cours) ; liste de paquets Wireshark DHCP (non capturée).
- c04 : adresse MAC fictive de PC-SIE-012 se terminant par 4f:a2:c1 ; PC-SIE-012 en 10.10.20.117 (repris de m05).
- c05 : étendues ajoutées : SIE-VOIP 10.10.30.100-200 (8 j), SIE-WIFI-INVITES 10.10.40.20-240 (bail 2 h, DNS 198.51.100.53 fictif), GRE-UTILISATEURS 10.20.20.100-200 (8 j) ; exclusion 10.10.20.150 (copieur Comptabilité) ; réservation 10.10.20.101 pour IMP-SIE-EXPL01 (MAC 00-1B-A9-3C-52-E7) ; relation de basculement « SIE-DC01-DC02 » (équilibrage 50/50) ; relais `ip helper-address 10.10.10.10` et `10.10.10.11` sur G0/0.20, .30, .40 de RT-SIE-01 et G0/0 de RT-GRE-01 ; poste PC-GRE-004 ; serveur Kea de labo (interface ens18, id d'étendue 20).
- c05 : sortie `show ip interface GigabitEthernet0/0.20` (format IOS de mémoire, non exécutée).
- c06 : SRV-DC01 titulaire du rôle d'émulateur PDC (à confirmer avec m10-c07) ; SRV-FIC01 serveur d'impression ; partage `Compta` sur SRV-FIC01 (D:\Partages\Compta) ; export NFS `/srv/nfs/sauvegardes-vm` sur SRV-SAV01 vers SRV-HV01 (rw) et SRV-SUP01 (ro) ; imprimante IMP-SIE-EXPL01 en 10.10.20.101 (réservation de c05).
- c06 : aucune sortie de commande présentée (seule une commande w32tm a été exécutée localement : « Accès refusé » sans droits administrateur, mentionné dans le cours).

## Points incertains
- c06 : signature SMB exigée par défaut : Windows 11 24H2 Pro/Entreprise/Éducation en émission et réception, Windows Server 2025 en émission seulement (page Learn « Control SMB signing behavior ») ; d'autres pages Microsoft annoncent émission et réception pour les deux : formulation retenue selon la page Learn. Invité refusé par défaut sauf Windows 11 Famille.
- c06 : calendrier Microsoft des pilotes d'impression tiers (restriction progressive 2026-2027, démentis partiels début 2026) et Windows Protected Print Mode facultatif : formulé prudemment, sans dates.
- c06 : systemd-timesyncd « en général » présent sur Debian 13 : non confirmé par une source officielle.
- c06 : paramètres des cmdlets SmbShare, SmbMapping, Printer vérifiés localement (Get-Command) ; ceux du rôle Print-Server non installables ici.
- c05 : statut ISC DHCP / Kea vérifié sur packages.debian.org le 22/11/2026 : isc-dhcp-server 4.4.3-P1-8 dans trixie, absent de forky ; kea-dhcp4-server 2.6.3 dans trixie, 3.0.3 dans trixie-backports ; id d'étendue obligatoire depuis Kea 2.6 (base de connaissances ISC). Chemin du fichier de baux Kea sous Debian (/var/lib/kea/kea-leases4.csv) de mémoire.
- c05 : codes du journal DhcpSrvLog (10, 11, 12, 13, 14) et sauvegarde automatique toutes les 60 minutes : de mémoire. Comportement des réservations Windows dans une plage d'exclusion non abordé volontairement.
- c05 : paramètres d'Add-DhcpServerv4Failover et d'Invoke-DhcpServerv4FailoverReplication vérifiés sur Microsoft Learn ; -Force de Set-DhcpServerv4OptionValue pour sauter la validation des DNS : de mémoire. Liste des protocoles relayés par défaut par ip helper-address : de mémoire.
- c04 : client DHCP de Debian 13 avec ifupdown : dhclient (isc-dhcp-client, obsolète) ou dhcpcd selon les paquets ; d'après une discussion debian-devel d'octobre 2025, ifupdown préfère encore dhclient. Formulé prudemment.
- c04 : intervalle de nouvel essai APIPA sous Windows « environ toutes les cinq minutes » : de mémoire. Comportement de l'indicateur broadcast non détaillé volontairement.
- c02 : valeurs SOA par défaut de Windows Server (refresh 15 min, retry 10 min, expire 1 jour, minimum 1 h) données de mémoire, conformes à la documentation habituelle.
- c03 : cmdlets DnsServer non testables (module absent de la machine, Windows 11 Home) : syntaxe validée par l'analyseur PowerShell 5.1, paramètres de Set-DnsServerPrimaryZone et Show-DnsServerCache vérifiés sur Microsoft Learn ; les autres de mémoire.
- c03 : paquet bind9 de Debian 13 (9.20.x) : plus de named.conf.default-zones ni db.local/db.127 dans la liste des fichiers (vérifié sur packages.debian.org) ; unité systemd `named.service`. Comportement exact des zones locales intégrées formulé prudemment.
- c03 : « transferts de zone désactivés par défaut sur les zones intégrées à AD » : de mémoire.

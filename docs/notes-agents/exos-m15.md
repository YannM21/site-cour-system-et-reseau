# Notes de l'agent exercices m15

## Erreurs ou imprécisions repérées dans les cours
- m15-c02 (section 2, sorties de couche 1/2) : incohérence de port pour PC-SIE-012. `show interfaces status` place PC-SIE-012 sur Gi0/5 (err-disabled) et PC-SIE-013 sur Gi0/6, alors que `show mac address-table` montre la MAC de la carte Ethernet du poste d'exemple (3c52.821a.4f07, la même que dans `Get-NetAdapter`) sur Gi0/6, et que m15-c03 (notes du rédacteur) place PC-SIE-012 sur Gi0/6. Correction proposée : dans le tableau `show interfaces status` de m15-c02, nommer Gi0/5 « PC-SIE-011 » et Gi0/6 « PC-SIE-012 » (et adapter le paragraphe et le journal qui citent Gi0/5 si besoin), ou choisir une autre MAC pour la table MAC.

- m15-c02 (section 4, « Le masque et la passerelle ») : l'échec du ping vers 10.10.10.20 avec un masque /16 suppose le proxy ARP désactivé sur la passerelle ; sous IOS, `ip proxy-arp` est actif par défaut et RT-SIE-01 répondrait à la requête ARP, le ping réussissant alors. Correction proposée : ajouter « si le proxy ARP est désactivé sur la passerelle, ce qui est la bonne pratique (no ip proxy-arp) ». Les exercices le précisent (ex. 5 et TP étape 5 de m15-c02).

## Ajouts au référentiel hors §10
- m15-c01 (TP) : poste client du laboratoire à l'adresse de laboratoire 10.10.10.117/24 sur le réseau interne LAB (même réseau que SRV-LNX01, faute de routeur entre VLAN dans le labo) ; scripts de TP `sabotage-m15.sh` (SRV-LNX01) et `Sabotage-M15.ps1` (client), dossiers `/root/.tp-m15/` et `C:\ProgramData\tp-m15\`.

- m15-c04 (TP) : registre CSV `C:Supportegistre-tickets.csv` et script `Nouveau-Ticket.ps1` (exécuté sans erreur sous Windows PowerShell 5.1, enregistré avec BOM) ; numéros de ticket au format aaaa-nnnn. Exercices : groupe GG-Comptabilite (m15-c03 ex. 5, nom supposé), sauvegarde de l'agence vers SRV-SAV01 à 12 h 20 (m15-c04 ex. 6, fictif).
- m15-c03 (TP) : compte local « stagiaire » sur la VM Windows, dossier C:ProgramDataTestApp.

- m15-c05 : ex. 2, application passée sur le port 127.0.0.1:8081 après mise à jour (fictif) ; ex. 4, serveur DHCP pirate en 192.168.0.0/24 sur SW-SIE-02, port montant Gi0/24 de SW-SIE-02 ; TP : service systemd `suivi-tournees` simulé par `python3 -m http.server 8080 --bind 127.0.0.1 --directory /srv/suivi`, SRV-SAV01 en VM 10.10.10.50, dossier `/root/anciennes-cles`.

- m15-projet : date fictive lundi 7 décembre 2026 ; PC-SIE-021 (j.martin), PC-SIE-030 (salle de réunion), PC-GRE-007 et bureau 4 sur SW-GRE-01 Gi0/4 ; nouvel arrivant fictif Paul Garnier ; dossier /srv/suivi/exports et /srv/archives/exports sur SRV-SAV01 ; relation de basculement DHCP « SIE-DC01-DC02 » (reprise de m09-c05) ; garantie opérateur de 4 h ; préfixe « form-* » des portables de formation (supposé, signalé dans le corrigé).

## Sorties « exemple représentatif » (non exécutées)
- m15-projet : toutes les sorties du contexte (Get-WinEvent, df/du, journalctl, show port-security, Get-DhcpServerv4ScopeStatistics, Get-DhcpServerv4Lease, journal rsync code 11, tracert). Texte exact de l'événement 1074 de Windows Update non relevé (paraphrasé dans le contexte).
- m15-c05 : sorties de l'ex. 2 (journal nginx, ss) et de l'ex. 3, gpresult de l'ex. 4. Vérifié réellement : `bash -n` sur les scripts `sauvegarde-lnx01.sh` et `age-sauvegarde.sh` ; dans un `if` sous `set -euo pipefail`, `$?` dans la branche `else` vaut bien le code de la commande testée (255 renvoyé et journalisé) ; calcul de l'âge en heures exécuté.
- m15-c03 : sorties tracert/mtr (ex. 3), nslookup (format relevé réellement sur Windows 11 fr-FR : « Serveur : » / « Address: » / « Nom : »), netstat. Vérifié réellement : refus d'écriture via `icacls … /deny "*S-1-5-32-545:(W)"` → `System.UnauthorizedAccessException` « L'accès au chemin d'accès … est refusé. », puis `/remove:d` rétablit l'écriture ; paramètres `-NoHostsFile` et `-DnsOnly` de Resolve-DnsName présents en 5.1 ; extraits PowerShell analysés sans erreur.
- m15-c02 : `show interfaces status` et `show logging` de SW-SIE-02 (exercice 2), sorties `nc` et `ss -tlnp` (exercice 4, reprises du format du cours). Relevé réellement ici : format de l'échec de `Test-NetConnection` (ligne « AVERTISSEMENT : TCP connect to (adresse : port) failed », champs PingSucceeded, PingReplyDetails (RTT), TcpTestSucceeded), messages de ping « Délai d'attente de la demande dépassé. » et « La requête Ping n'a pas pu trouver l'hôte … Vérifiez le nom et essayez à nouveau. ».
- m15-c01 exercice 5 : versions de paquets Debian 13 (nginx 1.26.3-3, libssl3t64 3.5.1-1 et suffixes +deb13u1) supposées, non vérifiées.
- m15-c01 : sorties `Get-HotFix`, `LastBootUpTime` (format relevé ici en culture anglaise, transposé en fr-FR), lignes de `/var/log/dpkg.log`, `journalctl --list-boots` (exercice 5). Sortie `Compare-Object` : format relevé réellement (colonnes InputObject / SideIndicator).

## Points incertains
- m15-c02 TP : comportement du proxy ARP dans Packet Tracer (le TP le désactive explicitement pour rendre le résultat déterministe).
- m15-c03 TP : Autoruns avec Hide Microsoft Entries masque les images signées Microsoft ; l'entrée de test pointe donc vers un fichier .cmd non signé (affichage supposé, non vérifié dans Autoruns).
- m15-projet : cohérence temporelle revue (hameçonnage reçu à 7 h 25 en 4G avant la coupure d'Internet de 7 h 41 ; messagerie supposée hébergée en ligne ; volume /srv de SRV-SAV01 porté à 2 To).
- m15-projet : `Set-DhcpServerv4Reservation -IPAddress … -ClientId …` pour changer l'adresse MAC d'une réservation (paramètres documentés, non exécuté) ; `quser /server:` et `logoff` à distance supposent les droits d'administration et le service correspondant actif sur le poste ; code rsync 11 pour « No space left on device » (usuel, non reproduit).
- m15-c05 TP : DHCP snooping dans Packet Tracer (prise en charge par le 2960 et comportement de l'option 82 selon la version) ; adresse LAN par défaut du Home Router de Packet Tracer (192.168.0.1 supposée) ; `systemctl kill -s KILL` déclenche bien `Restart=on-failure` (arrêt par signal non propre, conforme à la documentation systemd, non exécuté).
- m15-c04 : matrice du cours, cas « j.martin ne peut plus imprimer » classé P5 (planifiée) alors qu'il s'agit d'un incident ; cohérent avec la matrice mais P5 est décrit dans le SLA comme « amélioration, demande de confort » : à harmoniser éventuellement (P4 ou P5).
- m15-c02 TP : comportement de Packet Tracer pour la sécurité des ports (err-disabled après violation, commande `show port-security interface`) supposé conforme à m07-c05 ; `show interfaces status` disponible sur 2960 dans Packet Tracer (à confirmer selon la version).
- m15-c02 TP : `nft add rule … reject with tcp reset` (syntaxe nftables documentée, non exécutée ici).

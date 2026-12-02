# Notes de l'agent exercices m06 (c06 et projet)

## Incohérences repérées entre fichiers existants (à trancher en relecture)
- PC-SIE-012 : adresse 10.10.20.117 dans content/m05/m05-projet.js, mais 10.10.20.123 dans m06-c02, m06-c05 et m06-c06. Les fichiers m06 écrits ici suivent 10.10.20.123.
- SRV-LNX01 : adresse MAC 08:00:27:5d:1c:3a dans content/m05/m05-projet.js (VirtualBox), bc:24:11:5e:7a:01 dans m06-c01 et m06-c06 (Proxmox). Les fichiers m06 écrits ici suivent bc:24:11:5e:7a:01 pour les calculs ; le TP fait relever la MAC réelle de la VM.

## Vérifications faites
- Abréviations IPv6 (forme canonique RFC 5952), développements, EUI-64, adresses de nœud sollicité et MAC multicast 33:33 : calculés par script node (dossier temporaire de l'agent).
- Noms de règles du pare-feu Windows FPS-ICMP6-ERQ-In et FPS-ICMP4-ERQ-In relevés sur une machine Windows 11 réelle ; leur état par défaut sur une VM d'évaluation neuve n'a pas été vérifié (le TP dit « activez-la si elle ne l'est pas »).
- Libellés français de ping -6 relevés sur Windows 11 réel.

## m06-c06.exos.js (écrit, validé)
- Sorties marquées « exemple représentatif » (non issues d'une exécution réelle) : `ip -6 a` / `ip -6 r` de SRV-LNX01 sous VirtualBox (étape 1 du TP), deux lignes `tcpdump -e icmp6` (étape 6 : sollicitation et annonce de voisin, longueurs 86/32 calculées, horodatages et MAC du poste 08:00:27:a4:6b:12 inventés). La sortie `ipconfig` de l'exercice 4 est construite sur le modèle exact du cours.
- Points incertains : libellés `Expanded Address` / `Compressed address` de sipcalc (de mémoire, non exécuté) ; état `Duplicate` de `Get-NetIPAddress` après conflit (valeur d'énumération vérifiée sur Windows 11 réel, scénario non exécuté) ; mentions `tentative` et `dadfailed` de `ip -6 a` sous Linux (de mémoire, ordre non affirmé).
- Le TP n'utilise pas radvd (invérifiable ici) : l'absence d'annonce de routeur sur LAB est traitée comme une observation.
- Blocs Bash passés à `bash -n`, blocs PowerShell à l'analyseur 5.1 ; paramètres des cmdlets NetTCPIP vérifiés par Get-Command.

## m06-projet.js (écrit, validé)
- Ajouts au référentiel hors §10, tous présentés dans le projet comme hypothèses : entrepôt de Valence 10.30.0.0/16 (repris de m06-c04) avec VLAN 20, 30, 50, 60 TERMINAUX, 99 ; RT-VAL-01, SW-VAL-01, PC-VAL-001 à PC-VAL-012 ; liaisons 10.255.0.8/30 (RT-SIE-01 .9, RT-VAL-01 .10) et 10.255.0.12/30 de secours (RT-GRE-01 .13, RT-VAL-01 .14) ; VLAN 50 VIDEO au siège 10.10.50.0/24 (enregistreur .10, caméras .21 à .44) ; zones de service 172.16.60.0/24 par VLSM (VPN-NOMADES /25, DMZ-PARTENAIRES /27 avec SRV-EDI01 .130, DMZ-MESSAGERIE /29 avec SRV-MX01 .161, SYNC-FW /30 avec FW-SIE-02) ; publications 203.0.113.12 (SRV-EDI01, ports 22 et 443) et 203.0.113.13 (SRV-MX01, NAT 1:1) ; IPv6 Valence 2001:db8:30::/48, zones d0xx, liaisons ff00/ff04/ff08/ff12. À reporter dans le référentiel si les modules suivants réutilisent ces éléments (m08-c02 cite 10.30.0.1 comme adresse « qui n'existe nulle part » : cohérent tant que Valence reste une hypothèse de projet).
- Précision de convention : m06-c06 réserve « 2001:db8:10:ff00::/64 » aux liaisons ; le projet l'interprète comme un /64 par liaison (ff00, ff04, ff08, ff12).
- Tous les calculs IPv4 (alignement, plages, masques génériques, résumés 10.255.0.0/28 et 172.16.48.0/20, blocs libres) et IPv6 (forme canonique) vérifiés par script.

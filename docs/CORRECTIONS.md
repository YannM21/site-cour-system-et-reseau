# Corrections en attente (signalées par les agents, à trancher en relecture)

## m01
- FAIT 2026-11-22 — m01-c05 : 6 × 1,92 To en RAID 10 jugés « suffisants » pour 6,2 To ; le cours conclut désormais qu'ils ne suffisent pas et retient 6 × 3,84 To (11,52 To), comme le projet.
- FAIT 2026-11-22 — m01-c03 : cas réel PC-GRE-003 à 006 : BitLocker inactif faute de TPM, rien à suspendre (aligné sur les exos et le projet).
- FAIT 2026-11-22 — m01-c03 renvoie désormais à m13-c02 pour BitLocker (comme m01-c04 ; m13-c02 traite BitLocker).
- m01 cours : sorties lscpu / fdisk en anglais ; préciser `LC_ALL=C` ou l'installation en anglais.

## m02
- s.bernard : comptable (m02-c02 cas réel), compte standard du technicien (astuce de m02-c02), Commercial (cas réel m02-c05) — fixer un rôle (exos : comptable).
- m02-c04 cite `http://SRV-WSUS:8530` (serveur absent du référentiel) ; les exos placent WSUS sur SRV-FIC01.
- m02-c04 : `New-Item -Path 'HKCU:…' -Force` présenté pour « créer une clé » sans avertir qu'il vide une clé existante (vérifié).
- m02-c03 : seul l'événement 7034 est cité ; 7031 quand une action de récupération est configurée (à confirmer).
- m02-c03 : « espace après = obligatoire » pour sc.exe, non vérifié.
- Hôte de test en 26H2 (build 26300) alors que les cours s'arrêtent à 25H2 : vérifier les tableaux datés de m02-c01 et m02-c04.

## m03
- FAIT 2026-11-22 — m03-c05 (piège fstab) : le cours explique que le mode d'urgence exige le mot de passe root, verrouillé sur SRV-LNX01, et renvoie à l'instantané ou au support de secours (comme les exos).
- m03-c05 renvoie au disque sdb « ajouté dans m01-c01 », mais m01-c01 l'ajoute à la VM DEB-INVENTAIRE. Exos : disque ajouté à SRV-LNX01 en fin de TP m03-c01.
- j.martin : Exploitation (m03-c03) vs Comptabilité (m04-c01) — fixer un service (avec s.bernard, voir m02).
- m03-c03 : /etc/shadow affiche 20410 (18/11/2025) pour un compte créé le 19/11/2026 (20776).
- m03-c03 : « T majuscule presque toujours une erreur » alors que 3770 (drwxrws--T) est voulu dans l'exemple.
- /tmp : 1004260k (findmnt, c02) vs 984M (df, c05).
- Quiz m03 : dans certaines questions la bonne réponse est visiblement la plus longue.

## m05
- TRANCHÉ 2026-11-22 — MAC de SRV-LNX01 = 08:00:27:5d:1c:3a conservée : les exemples reproduisent le laboratoire VirtualBox (§10). Reste à ajouter, en relecture de m05-c04, une phrase disant que ce préfixe est celui de VirtualBox et qu'en production (Hyper-V) il serait 00:15:5d.
- Projet m05 : libellés Wireshark (« [TCP segment of a reassembled PDU] », menu « Exporter les paquets spécifiés ») cités de mémoire.
- MAC reprises des cours : PC-SIE-012 3c:52:82:1a:4f:07 ; passerelle VLAN 20 00:1a:2b:3c:4d:5e ; passerelle VLAN 10 00:1a:2b:3c:4d:61.

## Référentiel (ajouts des rédacteurs, à reporter au §10 du cahier si conservés)
- m01-c05 : BMC de SRV-HV01 en 10.10.99.21 ; onduleur 2 200 VA (projet m01).
- m05 : PC-SIE-012 = 10.10.20.117 ; seconde IP publique 203.0.113.11 (VPN télétravail) ; PostgreSQL 127.0.0.1:5432 sur SRV-LNX01 ; SW-SIE-03 budget PoE 370 W ; SSID « DURAND » (VLAN 20) et SSID invités (VLAN 40).

## m06 (relecture du 2026-11-22, rapport : docs/notes-agents/relecture-m06.md)
- FAIT — 25 corrections appliquées (SRV-LNX01 sous VirtualBox : MAC 08:00:27:5d:1c:3a, enp0s3, EUI-64 recalculé ; renvoi VPN ; résumé /17 ; NAT clear ip nat translation ; passerelle hors /25 ; diffusion).
- ÉCARTÉ — remplacer 10.10.20.117 par .123 dans m05-projet : .117 est l'adresse de PC-SIE-012 dans m04, m05 et m09 ; m06 utilise .123 et m08 .112. Fixé au §10 : .117 habituelle, autre adresse acceptable si le texte précise qu'elle vient d'un bail DHCP. À faire en relecture : ajouter cette précision à la première mention de PC-SIE-012 dans m06-c01 (ou c02) et m08-c01, sans toucher aux calculs fondés sur 123.

## m07 (relecture du 2026-11-22, rapport : docs/notes-agents/relecture-m07.md)
- FAIT — 19 corrections appliquées (IOS propose d'enregistrer au reload ; lien de secours Fa0/24 pris en compte dans les incidents de c03 ; ping de test STP intra-VLAN ; commutateur de prêt relié aux deux étages ; MAC VMware → Hyper-V 00:15:5d ; renvois de sections ; bannière M. Dupont ; Fa0/2 remis en VLAN 20 ; STP désactivé dans le contexte du projet).

## m08 (relecture du 2026-11-22, rapport : docs/notes-agents/relecture-m08.md)
- FAIT — 31 corrections appliquées (TP c02 : G0/1 à désactiver sur les deux routeurs, OP-LYON/OP-GRE intercalés ; tracert arrêté au saut 3 ; route par défaut en forme complète interface + prochain saut ; ACL en sortie et relais DHCP ; quiz c05 rééquilibré ; PC-SIE-012 en bail DHCP ; renvois m03-c01).
- À CONFIRMER si un IOS est disponible : une ACL en sortie ne filtre pas les offres DHCP réémises par le relais (comportement IOS connu, non testé).
- PC-SIE-012 en m06 (.123) : précision « bail DHCP » encore à ajouter à sa première mention.

## m09 (relecture du 2026-11-22, rapport : docs/notes-agents/relecture-m09.md)
- FAIT — 20 corrections appliquées par tools/apply-relecture.js (l.petit au lieu de j.martin dans l'exemple d'accès refusé de c06 ; avertissement BIND « has no address records » ; énoncé du cache négatif en c01 ; deux erreurs Kea bloquantes en c05 ; réservation = imprimante 10.10.20.101 ; bail confirmé au démarrage en c04 ; quiz c06 rééquilibré).

## Signalés par le rédacteur m13 (2026-11-22, détail : docs/notes-agents/redac-m13.md)
- Adresse VPN 203.0.113.10 / .11 incohérente dans m09-c02.exos (le §10 et m05 : .11 pour le VPN télétravail).
- m12-c01 : mention de NIS 2 à aligner sur m13-c06.
- m12-c04 : renvoi krbtgt vers m10-c07 cassé (le sujet n'y est pas traité) : corriger le renvoi.

## m10 (relecture, rapport : docs/notes-agents/relecture-m10.md)
- FAIT 2026-11-23 — 28 corrections appliquées par tools/apply-relecture.js (dont New-FsrmFileScreen : filtre actif par défaut, -Active ne fait que le préciser).

## m11 (relecture, rapport : docs/notes-agents/relecture-m11.md)
- FAIT 2026-11-23 — 10 corrections appliquées par tools/apply-relecture.js.

## m12 (relecture, rapport : docs/notes-agents/relecture-m12.md)
- FAIT 2026-11-23 — 18 corrections appliquées par tools/apply-relecture.js.

## m13 (relecture, rapport : docs/notes-agents/relecture-m13.md)
- FAIT 2026-12-01 — 17 corrections appliquées par tools/apply-relecture.js.

## m14 (relecture, rapport : docs/notes-agents/relecture-m14.md)
- FAIT 2026-12-01 — 15 corrections appliquées par tools/apply-relecture.js.

## m01 (relecture, rapport : docs/notes-agents/relecture-m01.md)
- FAIT 2026-12-02 — 89 corrections appliquées par tools/apply-relecture.js.

## m15 (relecture, rapport : docs/notes-agents/relecture-m15.md)
- FAIT 2026-12-02 — 9 corrections appliquées par tools/apply-relecture.js.

## m01 (relecture, rapport : docs/notes-agents/relecture-m01.md)
- FAIT 2026-12-02 — 90 corrections appliquées par tools/apply-relecture.js.

## m15 (relecture, rapport : docs/notes-agents/relecture-m15.md)
- FAIT 2026-12-02 — 36 corrections appliquées par tools/apply-relecture.js.

## m02 (relecture, rapport : docs/notes-agents/relecture-m02.md)
- FAIT 2026-12-02 — 89 corrections appliquées par tools/apply-relecture.js.
- FAIT 2026-12-02 (relecture-m02b.md) : projet m02 — préciser « 25H2 ou version plus récente (26H2) » ; TP m02-c03 — les événements 7036 ne sont plus systématiques sur les builds récentes : formuler prudemment.
- DÉCISION 2026-12-02 : la numérotation des ports des commutateurs du siège de m07 fait foi ; m15 est aligné dessus (relecture-examen.md).

## m05 (relecture, rapport : docs/notes-agents/relecture-m05.md)
- FAIT 2026-12-02 — 21 corrections appliquées par tools/apply-relecture.js.

- DÉCISIONS 2026-12-02 (relecture m03) : tunnel SSH de m03-c06 réorienté de 10.10.99.10:8006 (interface Proxmox, incompatible avec SRV-HV01 sous Hyper-V) vers le BMC 10.10.99.21:443 ; n.girard reste à la Comptabilité (m04, m10), le compte Exploitation du projet m03 devient c.fabre (Claire Fabre) ; j.martin conservé dans le groupe secondaire exploitation de m03-c03 (exemple voulu d'accès entre services) ; comptes complémentaires et BMC ajoutés au §10.

## m03 (relecture, rapport : docs/notes-agents/relecture-m03.md)
- FAIT 2026-12-02 — 72 corrections appliquées par tools/apply-relecture.js.

## Examen final et ports de m15 (relecture, rapport : docs/notes-agents/relecture-examen.md)
- FAIT 2026-12-02 — 99 corrections appliquées (8 examen, 91 m15 alignés sur la commutation de m07 ; scénarios de panne précisés pour que Rapid PVST+ ne contourne pas la panne). VLAN 998/999, liaisons /30, SW-GRE-01 et commutation du siège ajoutés au §10. Conflit 10.255.0.8/30 (m06 Valence hypothétique / m08-c02 secours) signalé dans le projet m06 sans renumérotation.

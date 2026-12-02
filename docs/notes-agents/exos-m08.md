# Notes de l'agent exercices m08

Notes tenues au fil de l'eau : erreurs repérées dans les cours (fichier, passage, correction proposée), ajouts au référentiel hors §10, sorties « exemple représentatif », points incertains.

## Lecture des cours m08 (avant rédaction)

### Erreurs ou maladresses repérées dans les cours
- content/m08/m08-c01.cours.js, section 5, encadré « À savoir » : « Le réponse de PC-GRE-003 » → « La réponse de PC-GRE-003 ».
- content/m08/m08-c01.cours.js (et m08-c03) : PC-SIE-012 est en 10.10.20.112, alors que m05-projet le place en 10.10.20.117 et m06-c05 en 10.10.20.123. Incohérence entre modules (l'adresse d'un poste DHCP peut changer, mais un même poste « fil rouge » gagnerait à garder la même adresse). Les exercices m08 reprennent 10.10.20.112, comme les cours m08.
- content/m08/m08-c01.cours.js, section 4 : SRV-LNX01 a l'interface `ens18` (Proxmox), alors que m05-projet utilise `enp0s3` (VirtualBox). Sans conséquence, à harmoniser si l'on veut.
- content/m08/m08-c01.cours.js, section 6 : « chaque routeur répond avec l'adresse de l'interface par laquelle le paquet est entré » ; c'est le comportement le plus courant, mais pas une règle absolue (certains équipements répondent avec l'adresse de l'interface de sortie vers l'émetteur). Formulation à nuancer (« en général »). Les exercices s'appuient sur la règle du cours.

### Ajouts au référentiel hors §10 repris des cours (cohérents entre c01 et c05)
- Transit RT-SIE-01 G0/2 10.255.0.5/30 ↔ FW-SIE-01 10.255.0.6 (déjà en m06-c05).
- Liaison de secours série 10.255.0.8/30 (RT-SIE-01 S0/0/0 .9, DCE ; RT-GRE-01 S0/0/0 .10), modules HWIC-2T.
- Variante commutateur de niveau 3 (m08-c03) : port routé Gi1/0/24 10.255.0.13/30 ↔ RT-SIE-01 G0/0 10.255.0.14.
- RID OSPF : 1.1.1.1 (RT-SIE-01), 2.2.2.2 (RT-GRE-01).
- PC-GRE-003 en 10.20.20.13 ; routeur d'un partenaire 10.10.10.250 donnant accès à 198.51.100.0/24 (m08-c02).
- SW-SIE-01 Gi0/2 = trunk vers RT-SIE-01 G0/0.
- ACL : 50 (VLAN 99), WIFI-INVITES-IN, AGENCE-IN, ADMIN-VTY.

### Calculs vérifiés (script node)
- Correspondance la plus longue, découpage de plages en blocs alignés (10.10.20.100-200 : 6 blocs, conforme au cours), masques génériques, sélection d'interfaces par les commandes network, coûts OSPF (série 1544 kbit/s : 64 et 6476 ; Gigabit : 1 et 10) : tous conformes aux cours.
- Comptages « variably subnetted » des tables des cours (15/4, 4/3, 11/3, 18/4, 12/3) : recomptés à la main ligne par ligne, cohérents (le 18/4 de c04 inclut la route 10.0.0.0/8 vers Null0, la /16 statique supprimée et les routes de la liaison série).

## m08-c01 (exercices) — fait
- Exemples représentatifs (pas d'IOS ni de Packet Tracer sur la machine de rédaction) : sorties `show ip route`, `ping`, `ipconfig`, `tracert -d` de l'exercice 5 ; colonnes et formats repris à l'identique du cours.
- Hors §10 (simplification de laboratoire, signalée dans le TP) : le VLAN 20 du siège est porté par l'interface physique G0/0 de RT-SIE-01, sans sous-interface ; FW-SIE-01 simulé par un routeur avec Loopback0 198.51.100.1/24 dans « Pour aller plus loin ».
- Exercice 3 : table de laboratoire fictive (routes 10.20.20.128/25 via 10.255.0.10 et 10.20.20.10/32) ; choix calculés par script.
- Points incertains Packet Tracer : `ping -n 1` sur le PC de Packet Tracer (sinon `ping` simple) ; `show ip route <adresse>` supposé disponible sur le 2911 de Packet Tracer ; affichage du TTL dans les détails de PDU du mode Simulation (présent dans les versions récentes, de mémoire).

## m08-c02 (exercices) — fait
- Exemples représentatifs : sorties `show running-config | include ip route`, `show ip route`, `show ip interface brief` (exercice 3), pings simple et étendu (exercice 4), `tracert -d 10.30.0.1` en boucle (exercice 5, le pare-feu étant supposé répondre aux sondes), `show ip route 10.20.20.13` et `show ip route 10.255.0.2` résolu par Null0 (exercice 6, format repris du cours m08-c01).
- Exercice 2 : l'affirmation « deux routes statiques de même distance vers le même préfixe sont installées ensemble (partage de charge) » repose sur la notion d'ECMP du cours m08-c01 ; comportement IOS standard.
- Hors §10 (laboratoire du TP) : FW-SIE-01 simulé par un routeur 2911 sans NAT, Loopback0 198.51.100.1/24 pour « Internet » ; un seul réseau au siège (VLAN 10 sur G0/0 physique) ; deux commutateurs 2960 OP-LYON et OP-GRE (liens Gi0/2 vers les routeurs, Gi0/1 entre eux) pour simuler une panne au-delà de l'interface.
- Points incertains Packet Tracer : forme interactive du ping étendu (repli prévu : ping depuis PC-GRE-003) ; `ping -n 20` sur le PC (repli : pings successifs) ; interruption d'un tracert par Ctrl+C ; comportement de la route à prochain saut seul résolue par Null0 (« Pour aller plus loin » demande de comparer avec le cours) ; lien direct routeur-routeur : désactiver G0/1 d'un côté fait tomber l'autre côté (hypothèse du cours, vraie dans Packet Tracer à ma connaissance).

## m08-c03 (exercices) — fait
- Exemples représentatifs : `show interfaces GigabitEthernet0/0.40` (Vlan ID 41), `show interfaces trunk`, `show running-config interface`, `ip route` de SRV-SAV01 (exercice 3) ; `show ip interface brief | include Vlan` et `show ip route` d'un commutateur sans `ip routing` (« Default gateway is 10.255.0.14 » suivi de l'en-tête Host/Gateway, format IOS de mémoire) (exercice 5).
- Exercice 5 : l'IOS refuse une adresse IP sur un port de niveau 2 sans `no switchport` ; le texte exact du message n'est pas cité (non vérifiable ici).
- Hors §10 (laboratoire du TP) : PC-TEST-30 (10.10.30.10), PC-TEST-40 (10.10.40.50), PC-TEST-99 (10.10.99.20) ; ports d'accès Fa0/1, Fa0/10, Fa0/15, Fa0/20, Fa0/24 de SW-SIE-01 (à harmoniser avec m07-c03 si ce chapitre fixe d'autres ports) ; sous-interface de test G0/0.50 créée puis supprimée.
- Points incertains Packet Tracer : changement d'encapsulation sur une sous-interface déjà adressée (le TP prévoit de ressaisir l'adresse si elle est effacée) ; affichage de l'en-tête 802.1Q dans les détails de PDU du mode Simulation ; `ping -n 1` sur le PC.

## m08-c04 (exercices) — fait
- Exemples représentatifs : `show ip ospf neighbor` (dont l'état EXSTART/DR du cas B), `show ip ospf interface GigabitEthernet0/1` (format IOS de mémoire : Network Type, State, Designated Router, Timer intervals), `show ip protocols` (zone 1, liste des interfaces passives après `passive-interface default`, qui inclut ici G0/2 non couverte par OSPF : à confirmer), extraits de tables OSPF.
- Exercice 2, question 4 (référence différente sur un seul routeur) : calcul fondé sur le principe que chaque routeur annonce dans ses LSA le coût de ses propres interfaces (11 dans les deux sens) ; conforme au mode de calcul exposé par le cours (somme des coûts des interfaces de sortie, y compris celle du dernier routeur).
- Exercice 4, cas B et D : les commandes de correction de la MTU et des intervalles (`ip mtu`, `ip ospf hello-interval`) ne figurent pas dans le cours ; la correction dit seulement de retirer le réglage modifié, repéré dans la configuration de l'interface.
- Point du cours à préciser (m08-c04, section 4) : l'exemple de configuration ne contient pas `auto-cost reference-bandwidth`, et les coûts affichés ([110/2], 65) correspondent bien à la référence par défaut ; cohérent, mais une phrase pourrait le dire explicitement.
- Points incertains Packet Tracer : `show ip route static` (repli prévu sur `show ip route`) ; affichage de l'avertissement d'`auto-cost reference-bandwidth` ; `passive-interface default` ; liens routeur-commutateur en Gigabit (ports Gi0/1 et Gi0/2 du 2960) pour conserver BW 1000000 et le coût 10 avec la référence 10 000 (le TP prévient du cas d'un lien négocié à 100 Mbit/s).

## m08-c05 (exercices) — fait
- Exemples représentatifs : `show access-lists` (WIFI-INVITES-IN, AGENCE-IN avec compteurs inventés) ; format des compteurs « (n matches) » repris du cours (Packet Tracer affiche peut-être « (n match(es)) »).
- Effets sans état vérifiés pas à pas dans les deux sens pour chaque test du TP (réponses refusées par AGENCE-IN, ACL 50 et WIFI-INVITES-IN : échecs annoncés comme attendus).
- Hors §10 (TP) : SRV-SUP01 joué par un PC, PC-INVITE 10.10.40.50, PC-ADM 10.10.99.20, WEB-EXT 198.51.100.80 (HTTP + DNS `web.example`), ACL de test TEST-LIAISON.
- Points incertains Packet Tracer : insertion par numéro de séquence dans une ACL nommée (méthode de repli décrite), `ip access-list resequence`, suppression de toute la liste par `no access-list 50 deny …`, `crypto key generate rsa general-keys modulus 2048` (la version de PT peut demander la taille de clé de façon interactive).
- Reste à faire (consigne de reprise : ne plus toucher qu'au projet) : dans le quiz c05, la bonne réponse est le choix le plus long pour 6 questions sur 14 (Q1, Q2, Q8, Q11, Q12, Q13) ; à rééquilibrer en relecture.

## m08-projet — fait
- Simplifications annoncées dans le contexte : VLAN 30 hors périmètre, FW-SIE-01 joué par un routeur sans NAT, OP-LYON/OP-GRE pour simuler la panne opérateur, hôtes en adressage statique, SRV-SUP01 joué par un PC, SRV-DC01 en serveur DNS Packet Tracer.
- Ajout au cahier des charges par rapport au cours : entrée `permit icmp 10.20.20.0 0.0.0.255 host 10.10.10.40` dans AGENCE-IN (exigence de supervision), conséquence directe du caractère sans état exposé dans m08-c05.
- Conséquences sans état assumées et documentées dans la matrice : le siège (hors SRV-SUP01) ne peut pas pinguer l'agence ; RT-GRE-01 s'administre par 10.255.0.2 (ou 10.255.0.10 en bascule), pas par 10.20.20.254.
- Sorties `show ip ospf neighbor` et `show ip route` du corrigé : exemples représentatifs ; coûts calculés ([110/20], 6486, comptage 10 subnets / 3 masks).

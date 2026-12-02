# Notes de l'agent exercices m07

Notes tenues au fil de l'eau : erreurs repérées dans les cours (fichier, passage, correction proposée), ajouts au référentiel hors §10, sorties « exemple représentatif », points incertains.

## m07-c01 (cours)
- content/m07/m07-c01.cours.js, section 2 « La taille de la table » : « cette limite devient une cible pour un attaquant (section 8) ». L'attaque est traitée en section 9. Correction proposée : « (section 9) ».
- content/m07/m07-c01.cours.js, section 4 : l'exemple d'entrée statique `mac address-table static 0050.56b2.1a20 vlan 10 interface FastEthernet0/4` sur SW-SIE-01 utilise le VLAN 10 alors que tout le chapitre se place avant les VLAN (tout en VLAN 1) et que m07-c03 met les serveurs de SW-SIE-01 sur Fa0/1 - 8 en VLAN 10. Pas faux en soi, mais à signaler par une incise « (une fois les VLAN créés, voir m07-c03) ».
- content/m07/m07-c01.cours.js, section 5 : le décompte « en ne considérant que les liens vers les postes » est une convention ; les exercices m07-c01 précisent systématiquement la convention de comptage dans l'énoncé.

## m07-c01 (exercices)
- Exemples représentatifs (pas d'IOS ni de Packet Tracer sur la machine de rédaction) : sorties `show mac address-table` et `show mac address-table count` des exercices 3 et 5 et du TP, message %SW_MATM-4-MACFLAP_NOTIF de l'exercice 5 ; colonnes reprises à l'identique du cours.
- Hors §10 (simplification de laboratoire) : dans le TP et l'exercice 3, tous les postes sont dans le VLAN 1 avec des adresses statiques 10.10.20.11 à 10.10.20.16 (avant la mise en place des VLAN) ; postes PC-GRE-004 et un petit commutateur non géré à l'agence (exercice 1) ; concentrateur Hub-PT dans le TP.
- Point incertain : sur le 2960 de Packet Tracer, les variantes `show mac address-table count` et `show mac address-table aging-time` ne sont peut-être pas toutes implémentées ; le TP prévoit un repli sur `show mac address-table`.

## m07-c02 (cours)
- Aucune erreur bloquante relevée. Topologie de la maquette reprise du cours : 2960-24TT, SW-SIE-01 Fa0/24 vers RT-SIE-01 G0/0, SW-SIE-01 Gi0/1 vers SW-SIE-02 Gi0/1, SW-SIE-01 Gi0/2 vers SW-SIE-03 Gi0/1, secours Fa0/24 entre SW-SIE-02 et SW-SIE-03 ; SVI 10.10.99.1 à .3, passerelle 10.10.99.254, poste d'administration 10.10.99.12.
- Remarque mineure : le schéma de la maquette place le poste d'administration 10.10.99.12 sur SW-SIE-01 sans indiquer le port ; les exercices le branchent sur un port d'accès VLAN 99 choisi par eux (TP c02 : SW-SIE-02 Fa0/11, provisoire).

## m07-c02 (exercices)
- Exemples représentatifs : sorties `show ip interface brief | include Vlan` et `show interfaces status | include Fa0/14` de l'exercice 5 (format repris du cours).
- Exercice 4 : affirmation hors cours, exacte selon la documentation IOS : une ligne VTY avec `login` sans mot de passe refuse la connexion (« Password required, but none set »). Formulée prudemment.
- TP : la commande `show ssh` et `telnet` depuis le PC de Packet Tracer sont supposées disponibles (PT 8.2) ; non vérifié sur la machine de rédaction.

## m07-c03 (cours)
- content/m07/m07-c03.cours.js, section 5, paragraphe après la table d'affectation : « elles [les bornes Wi-Fi] étiquettent elles-mêmes leur trafic d'administration dans le VLAN 40, où le plan d'adressage leur réserve les adresses .1 à .9 ». Placer l'administration des bornes dans le VLAN des invités contredit la logique du VLAN 99 ADMIN (m07-c02 : l'administration ne doit pas être joignable depuis un VLAN ouvert). Correction proposée : administration des bornes dans le VLAN 99 (ajouter 99 à la liste autorisée des trunks Fa0/17 à Fa0/20 de SW-SIE-03), ou justifier explicitement le choix et renvoyer au filtrage. À trancher (m06-c04 est cité comme source du plan d'adressage).
- Cohérence : la table d'affectation de m07-c03 (SW-SIE-03 : Fa0/1 à Fa0/16 postes, Fa0/17 à Fa0/20 bornes en trunk 20,40) sert de référence ; l'exercice 3 de m07-c02 a été aligné dessus.
- Hors §10 repris du cours : VLAN 998 PARKING et 999 NATIF, BMC de SRV-HV01 en 10.10.99.21, poste d'administration 10.10.99.12, SRV-HV01 sur SW-SIE-01 Fa0/9 et Fa0/10.

## m07-c03 (exercices)
- Exemples représentatifs : message %CDP-4-NATIVE_VLAN_MISMATCH, sorties `show interfaces trunk` et `show interfaces FastEthernet0/24 switchport` de l'exercice 4 (formats repris du cours).
- Hors §10 : PC-INVITE 10.10.40.50, PC-SIE-001 10.10.20.11 et PC-SIE-021 10.10.20.31 en adressage statique dans le TP ; PC-SIE-031 en 10.10.40.57 (exercice 5).
- Point incertain : TP, panne 1 — avec PVST+ actif, retirer le VLAN 20 de Gi0/2 fait reconverger le VLAN 20 par le lien de secours Fa0/24 ; le ping peut donc réussir après convergence. Le TP le formule ainsi (« selon l'état de Spanning Tree »).

## m07-c04 (cours)
- Aucune erreur relevée. Données reprises du cours : MAC de SW-SIE-01 0019.e7a1.1100 et de SW-SIE-03 0019.e7c3.3300 (hors §10, inventées par le cours) ; priorités 4096 (SW-SIE-01) et 8192 (SW-SIE-02).
- Remarque mineure : le cours (section 1) cite m08-c01 pour le TTL ; à vérifier que m08-c01 traite bien du TTL (renvoi plausible).

## m07-c04 (exercices)
- Hors §10 : adresse MAC de SW-SIE-02 0019.e7b2.2200 ; dans l'exercice 2, SW-SIE-03 reçoit volontairement l'adresse 000a.41c3.3300 (modèle ancien) pour illustrer une racine subie ; commutateurs A à D de l'exercice 1.
- Exemples représentatifs : `show spanning-tree vlan 30` (exercice 3), messages BLOCK_BPDUGUARD et ERR_DISABLE (exercice 5), repris du format du cours.
- Points incertains (TP) : l'option `ping -t` de l'invite de commandes des PC de Packet Tracer (repli proposé : `ping -n 200`) ; l'affichage des messages dans `show logging` sous Packet Tracer (repli : lire la console).

## m07-c05 (cours)
- content/m07/m07-c05.cours.js, section 4 « Traiter une violation » : « messages identiques à ceux étudiés au chapitre m15-c02 » : renvoi vers un chapitre ultérieur présenté comme déjà étudié. Correction proposée : « messages que l'on retrouvera au chapitre m15-c02 ».
- Cohérence vérifiée : Fa0/23 de SW-SIE-02 et SW-SIE-03 réservé en m07-c03 et utilisé ici pour Po1 ; numéro de groupe 1 des deux côtés.

## m07-c05 (exercices)
- Exemples représentatifs : `show etherchannel summary` (exercice 3, légende omise), messages PSECURE_VIOLATION et ERR_DISABLE et `show port-security interface` (exercice 4), `show ip dhcp snooping` (exercice 5) ; formats repris du cours, sauf la sortie de `show ip dhcp snooping`, construite d'après la documentation Cisco (colonnes Interface / Trusted / Rate limit), à vérifier.
- Hors §10 (simplifications de laboratoire du TP) : SRV-DHCP-LAB 10.10.20.250 dans le VLAN 20 sur SW-SIE-01 Fa0/13 (provisoire) au lieu de SRV-DC01 joint par relais ; ROUTEUR-PERSO 192.168.1.1 sur SW-SIE-03 Fa0/5 ; deux PC de test 10.10.20.41 et .42 ; Port-channel 2 vers SRV-HV01 (Fa0/9 - 10 de SW-SIE-01, exercice 5).
- Points incertains : comportement exact de Packet Tracer pour un membre d'EtherChannel modifié seul (drapeau s ou retrait), support de `show lacp neighbor`, de DHCP snooping et de `errdisable recovery` selon la version de Packet Tracer ; le TP demande de noter les commandes refusées.

## m07-projet
- Hors §10 (maquette) : PC-SIE-001/002 en 10.10.20.11/.12, PC-SIE-021/022 en 10.10.20.31/.32, PC-INVITE 10.10.40.50, ROUTEUR-PERSO 192.168.1.1, PC-ADMIN 10.10.99.12 (repris de m07-c02/c03) ; affectation des serveurs aux ports Fa0/1 (SRV-DC01) et Fa0/3 (SRV-FIC01) de SW-SIE-01, cohérente avec le schéma de m07-c03.
- Choix de conception à valider en relecture : test T3 réalisé en passant provisoirement Fa0/20 de SW-SIE-03 (trunk vers borne) en accès VLAN 40, faute de borne Wi-Fi simulable simplement ; sécurité des ports et DHCP snooping limités à SW-SIE-02 et SW-SIE-03, comme dans le cours m07-c05 (SW-SIE-01 n'a pas de ports utilisateurs).
- Points incertains : coût Spanning Tree exact du Port-channel de deux liens FastEthernet en méthode courte (le corrigé dit seulement qu'il reste supérieur à 4, ce qui ne change pas l'élection) ; comportement de Packet Tracer pour le test T9 (offres DHCP d'un Server-PT bloquées par DHCP snooping) et prise en charge de `ip dhcp snooping limit rate` ; le corrigé demande de noter les commandes refusées.
- Le projet n'exige pas le routage entre VLAN (m08-c03) : l'isolement est prouvé par l'échec des pings entre VLAN, la connectivité par les pings intra-VLAN entre étages et l'accès SSH aux SVI du VLAN 99.

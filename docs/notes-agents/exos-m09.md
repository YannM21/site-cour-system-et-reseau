# Notes de l'agent exercices m09

## m09-c01 (exos)
### Sorties « exemple représentatif » (non exécutées)
- Exercice 3 : trois sorties `dig` réduites (format repris du cours, valeurs transposées ; TTL 2140 en cache, NXDOMAIN avec `aa` depuis SRV-DC01).
- Exercice 4 : sorties `nslookup` et `Resolve-DnsName` (format repris du cours) ; adresse fautive 10.10.10.39 inventée.
### Ajouts au référentiel hors §10
- `198.51.100.2` = ns1 (repris de redac-m09) ; adresse 10.10.10.39 fictive (ancienne adresse de SRV-LNX01 dans le fichier hosts du poste de s.bernard).
- TP : résolveur public 9.9.9.9 utilisé uniquement en test sur la VM NAT ; `www.example.com` comme nom public de test ; 192.0.2.99 / 192.0.2.98 pour les entrées de hosts.
### Points incertains
- TP étape 7 : `dig +trace` peut être filtré par certains réseaux (signalé dans l'étape).
- TTL affiché par Resolve-DnsName pour une entrée du fichier hosts non vérifié : volontairement non exploité dans l'exercice 4.

## m09-c02 (exos)
### Sorties « exemple représentatif »
- TP étape 5 : sortie `named-checkzone` (« zone .../IN: loaded serial ... » puis « OK »), format connu de BIND, non exécutée.
- TP étapes 6 et 8 : option `named-checkzone -D -o -` (forme développée de la zone) donnée de mémoire ; message « CNAME and other data » de l'étape 7 non cité mot pour mot (l'apprenant relève le message exact).
### Vérifié localement
- `Resolve-DnsName -Type CAA` refusé sous Windows PowerShell 5.1 (ParameterBindingException : CAA absent de l'énumération Microsoft.DnsClient.Commands.RecordType) ; propriétés de l'objet SOA relevées sur example.com (PrimaryServer, NameAdministrator, SerialNumber, TimeToZoneRefresh, TimeToZoneFailureRetry, TimeToExpiration, DefaultTTL).
### Ajouts au référentiel hors §10
- Enregistrement fictif `extranet` (alias de portail.prestataire.example) et TXT `verif-fournisseur=7f3a9c2e` ; enregistrement `courrier` de l'exercice d'audit ; réseau Wi-Fi d entrepôt hypothétique 10.10.44.0/22 (exercice 4, purement calculatoire).
- Poste de Grenoble 10.20.20.15 (repris de m06-c05).
### Points incertains
- Paquet `bind9-utils` (Debian 13) supposé fournir named-checkzone sans le serveur : de mémoire.
- TP : enregistrements publics de gmail.com / google.com (MX, TXT, CAA, `_imaps._tcp.gmail.com` SRV) susceptibles d'évoluer ; l'étape demande de noter l'absence éventuelle.

## m09-c03 (exos)
### Ajouts au référentiel hors §10
- Alias `supervision` vers SRV-SUP01 (exercice 2) ; imprimante fictive en 10.10.20.150 (exercice 5, cohérent avec l'exclusion « copieur Comptabilité » de redac-m09).
- TP : SRV-DC01 (Windows Server 2025 évaluation) NON promu, zones stockées dans des fichiers (`-ZoneFile`), instantané à conserver pour m10-c03 ; redirecteur conditionnel de laboratoire `durand-transports.example` vers 10.10.10.30 (BIND primaire de la copie publique).
### Points incertains (cmdlets DnsServer non testables ici : module absent, syntaxe validée par l'analyseur 5.1)
- `Add-DnsServerPrimaryZone -NetworkId ... -ZoneFile ...` (jeu de paramètres fichier + NetworkId) : de mémoire.
- Propriétés `SecureSecondaries`, `SecondaryServers`, `Notify` de l'objet renvoyé par `Get-DnsServerZone -Name` ; `RecordData.SerialNumber` d'un enregistrement SOA : de mémoire.
- Mises à jour dynamiques à `None` par défaut pour une zone fichier créée en PowerShell : de mémoire.
- Ouverture automatique des règles de pare-feu « Serveur DNS » à l'installation du rôle : de mémoire.
- TP étape 9 : comportement de `rndc reload` avec une configuration invalide (échec, ancienne configuration conservée) : de mémoire.
- `Resolve-DnsName ... -Server 10.10.10.30` vers BIND hors ACL de récursion : réponse REFUSED attendue, libellé d'erreur Windows non relevé.

## m09-c04 (exos)
### Sorties « exemple représentatif »
- Exercice 4 : quatre listes de paquets Wireshark construites (format repris du cours) ; intervalles des Discover répétés de la capture A inventés ; NAK relayé envoyé en diffusion (capture C) plausible, non vérifié.
- Exercice 2 : extrait `ipconfig /all` repris tel quel du cours.
### Ajouts au référentiel hors §10
- Serveur DHCP de laboratoire fictif 10.10.20.10 dans l'exercice 1 (laboratoire isolé, sans relais) ; poste 10.10.20.131 et 10.10.20.128 ; faux serveur 192.168.0.1 repris du cas réel du cours.
### Points incertains
- TP étape 7 : Debian 13 avec ifupdown ne s'attribue pas d'adresse 169.254 en l'absence de DHCP (pas d'avahi-autoipd par défaut) : de mémoire, à confirmer.
- TP : le mode NAT de VirtualBox fournit un serveur DHCP intégré (adresse non citée volontairement).
- Message exact de `ipconfig /renew` sans serveur : l'apprenant le relève (le cours donne « Une erreur s'est produite lors du renouvellement de l'interface »).

## m09-c05 (exos)
### Sorties « exemple représentatif »
- Exercice 4 : sortie `show ip interface GigabitEthernet0/0` de RT-GRE-01 (format repris du cours, non exécutée).
### Vérifié
- Les deux configurations Kea de l'exercice 5 (erronée et corrigée) passent `JSON.parse` (pas de commentaires).
### Ajouts au référentiel hors §10
- Borne Wi-Fi du personnel en 10.10.20.142 (exercices 1 et 2) ; TP : réseau interne VirtualBox `LAB-U` simulant le VLAN 20, SRV-DC01 en 10.10.20.10 et SRV-LNX01 en 10.10.20.11 sur une seconde carte (adresses de laboratoire hors plage), client Debian réservé en 10.10.20.101 (adresse de l'imprimante IMP-SIE-EXPL01 en production, réutilisée en laboratoire), dossier `C:\Sauvegardes` pour l'export.
- Packet Tracer : RT-SIE-01 en routeur sur un bâton avec G0/0.10/.20/.30, serveur Packet Tracer jouant SRV-DC01 (VM injoignables depuis Packet Tracer).
### Points incertains
- TP : serveur DHCP Windows en groupe de travail (non membre du domaine) qui distribue sans autorisation AD : comportement connu, non vérifié ici ; formulé comme « l'autorisation ne s'applique pas ici ».
- `-Force` de `Set-DhcpServerv4OptionValue` (TP étape 3) : repris du cours, noté « de mémoire » par le rédacteur.
- Message exact de `kea-dhcp4 -t` sans `"id"` : l'apprenant le relève (non cité).
- Packet Tracer : affichage du champ GIADDR dans le détail du PDU DHCP en mode Simulation : de mémoire.
- Codes DhcpSrvLog (marqués « de mémoire » par le rédacteur) volontairement non exploités : l'apprenant relève les codes de son journal.

## m09-c06 (exos)
### Erreur repérée dans le cours
- m09-c06, schéma texte « Publier un partage » : « j.martin n'est pas membre » du groupe Comptabilité, alors que le référentiel §10 fait de Julien Martin un membre de la Comptabilité. Correction proposée : prendre `l.petit` (Commercial) comme exemple d'accès refusé. Les exos utilisent j.martin membre (accès Modification) et l.petit refusé.
### Ajouts au référentiel hors §10
- Groupes Comptabilité, Direction, Commercial (exercice 3) ; poste PC-GRE-007 ; TP : comptes locaux `jmartin`/`lpetit` et groupe local `Comptabilite` sur SRV-DC01 non promu, partage `C:\Partages\Compta`, imprimante fictive IMP-LAB01 en 10.10.10.99, client Windows 11 en 10.10.10.117, SRV-LNX01 jouant SRV-SAV01 et le client Debian jouant SRV-SUP01 (10.10.10.40).
### Points incertains
- TP : `New-SmbShare -ChangeAccess "*S-1-5-32-545"` (forme SID avec astérisque) non vérifiée, repli sur les noms localisés prévu dans l'étape ; `icacls` avec `*SID` : syntaxe connue.
- TP : pilote intégré « Microsoft PS Class Driver » supposé présent dans le magasin de pilotes de Windows Server 2025 (repli prévu).
- Signature SMB : volontairement non détaillée par édition dans le quiz (point incertain du rédacteur).
- c06 : 7 questions sur 14 ont la bonne réponse la plus longue (seuil visé ~1/3) ; non retouché faute de temps (consigne de reprise limitée au projet) : à rééquilibrer en relecture.

## m09-projet
### Ajouts au référentiel hors §10
- IMP-GRE-01 (MAC fictive 00-1B-A9-7E-41-0C) réservée en 10.20.20.101 ; badgeuse en fixe 10.20.20.120 (exclusion) ; alias `imprimante-grenoble` ; enregistrement `rt-gre-01` en 10.20.20.254 ; groupe de domaine Exploitation ; partage `Exploitation` sur SRV-FIC01 (D:\Partages\Exploitation) mappé en P: ; route statique RT-GRE-01 `10.10.0.0/16 via 10.255.0.1`, RT-SIE-01 `10.20.0.0/16 via 10.255.0.2`, liaison sur G0/1 des deux routeurs.
### Points incertains
- Affichage de la réservation (libre ou réservée) par Get-DhcpServerv4ScopeStatistics : formulé prudemment dans le corrigé.
- Packet Tracer : services DNS/NTP du serveur et `show ntp associations` sur 2911 supposés disponibles (versions 8.2+).

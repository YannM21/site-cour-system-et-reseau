# Relecture m15 — Dépannage méthodique et support

## Corrections

- [gravité haute] content/m15/m15-c02.cours.js — `Gi0/5     PC-SIE-012         err-disabled` → `Gi0/5     PC-SIE-011         err-disabled` — signalé par l'agent exercices : la table MAC place la carte du poste d'exemple (3c52.821a.4f07) sur Gi0/6, et m15-c03 (miroir de port, exercices) place PC-SIE-012 sur Gi0/6
- [gravité haute] content/m15/m15-c02.cours.js — `Gi0/6     PC-SIE-013         connected` → `Gi0/6     PC-SIE-012         connected` — même incohérence de port (suite de la correction précédente)
- [gravité haute] content/m15/m15-c02.cours.js — `il envoie une requête ARP qui reste sans réponse. Une passerelle absente` → `il envoie une requête ARP qui reste sans réponse si le proxy ARP est désactivé sur la passerelle, ce qui est la bonne pratique (<code>no ip proxy-arp</code>) ; activé par défaut sous Cisco IOS, il ferait répondre le routeur à la place du serveur et masquerait l'erreur de masque. Une passerelle absente` — omission signalée par l'agent exercices : sans cette condition l'affirmation est fausse avec la configuration IOS par défaut ; les exercices (ex. 5, TP étape 5) le précisent déjà
- [gravité basse] content/m15/m15-c02.cours.js — `Interface : 10.10.20.112 --- 0xc` → `Interface : 10.10.20.117 --- 0xc` — poste d'exemple (PC-SIE-012, Gi0/6) : adresse habituelle du §10, déjà utilisée par les exercices du chapitre (SourceAddress 10.10.20.117)
- [gravité basse] content/m15/m15-c02.cours.js — `le poste 10.10.20.112 croit` → `le poste 10.10.20.117 croit` — même harmonisation d'adresse (§10)
- [gravité basse] content/m15/m15-c02.cours.js — `text-anchor="middle">10.10.20.112</text>` → `text-anchor="middle">10.10.20.117</text>` — même harmonisation d'adresse dans le schéma du ping par étapes
- [gravité basse] content/m15/m15-c02.cours.js — `SourceAddress    : 10.10.20.112` → `SourceAddress    : 10.10.20.117` — même harmonisation d'adresse
- [gravité moyenne] content/m15/m15-c01.cours.js — `s.bernard refusée partout sur le partage Comptabilité` → `j.martin refusé partout sur le partage Comptabilité` — s.bernard est à l'Exploitation (agence de Grenoble, §10) : un refus sur le partage Comptabilité serait normal et n'illustre pas une panne de compte ; j.martin est au service Comptabilité
- [gravité moyenne] content/m15/m15-c01.cours.js — `Tout le premier étage, raccordé à SW-SIE-02, est coupé` → `Tout le deuxième étage, raccordé à SW-SIE-02, est coupé` — m07 (m07-projet) : SW-SIE-02 dessert le deuxième étage, SW-SIE-03 le premier

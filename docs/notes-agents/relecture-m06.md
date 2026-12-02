# Relecture m06 — Adressage IP et sous-réseaux

Contrôles effectués : `node tools/validate.js m06 --strict` (0 erreur) ; tous les calculs IPv4 (conversions, masques, réseaux, diffusions, plages, VLSM, résumés, remplissages) et IPv6 (formes canoniques, EUI-64, nœud sollicité, /56) refaits ; fonction PowerShell `Get-InfoReseau` exécutée sous Windows PowerShell 5.1 (résultats et messages d'erreur du TP m06-c03 conformes) ; sorties ipcalc/sipcalc vérifiées (valeurs décimale et hexadécimale justes) ; quiz : bonnes réponses justes et réparties ; renvois par id vérifiés (m05-c03, m08-c01, m08-c03, m13-c03 cohérents) ; total de la grille du projet = 20.

Les corrections marquées « remplacer toutes les occurrences » sont à appliquer dans l'ordre indiqué.

## Cohérence avec le référentiel §10 (MAC et interface de SRV-LNX01)
Le §10 fixe SRV-LNX01 sous VirtualBox, MAC `08:00:27:5d:1c:3a` (repris en m05 et dans les TP de m06-c06) ; les cours m06-c01 et m06-c06 le montrent sous Proxmox (`bc:24:11:5e:7a:01`, `ens18`), et le TP de m06-c01 lui donne une troisième MAC. EUI-64 recalculé : `0a00:27ff:fe5d:1c3a`, nœud sollicité `ff02::1:ff5d:1c3a`, MAC multicast `33:33:ff:5d:1c:3a`.

- [gravité moyenne] content/m06/m06-c01.cours.js — `ens18` (remplacer toutes les occurrences, 6) → `enp0s3` — étape 1 ; interface VirtualBox du référentiel (§10, TP m06-c01 à c06).
- [gravité moyenne] content/m06/m06-c01.cours.js — `(ici une carte virtuelle sous Proxmox). Vous rencontrerez aussi <code>enp0s3</code> (VirtualBox)` → `(ici une carte virtuelle sous VirtualBox). Vous rencontrerez aussi <code>ens18</code> (Proxmox)` — étape 2, après le remplacement global ; cohérence §10.
- [gravité moyenne] content/m06/m06-c01.cours.js — `link/ether bc:24:11:5e:7a:01` → `link/ether 08:00:27:5d:1c:3a` — MAC de SRV-LNX01 fixée par le §10.
- [gravité basse] content/m06/m06-c01.cours.js — supprimer la ligne `    altname enp0s18` (avec son saut de ligne) — nom alternatif propre au bus PCI Proxmox, sans objet sous VirtualBox.
- [gravité moyenne] content/m06/m06-c01.exos.js — `08:00:27:4e:66:a1` → `08:00:27:5d:1c:3a` — MAC de SRV-LNX01 du §10.
- [gravité moyenne] content/m06/m06-c01.exos.js — `fe80::a00:27ff:fe4e:66a1` → `fe80::a00:27ff:fe5d:1c3a` — lien local EUI-64 recalculé à partir de la MAC du §10.
- [gravité basse] content/m06/m06-c01.exos.js — `Le cours montre ce serveur sous Proxmox avec une interface <code>ens18</code> ; sous VirtualBox, elle s'appelle <code>enp0s3</code>.` → `Comme dans le cours, l'interface s'appelle <code>enp0s3</code> sous VirtualBox.` — à appliquer avec les corrections du cours.
- [gravité moyenne] content/m06/m06-c06.cours.js — `Identifiant d'interface    be24:11ff:fe5e:7a01` → `Identifiant d'interface    0a00:27ff:fe5d:1c3a` — étape a ; EUI-64 de 08:00:27:5d:1c:3a.
- [gravité moyenne] content/m06/m06-c06.cours.js — `be24:11ff:fe5e:7a01` (remplacer toutes les occurrences restantes, 4) → `a00:27ff:fe5d:1c3a` — étape b ; lien local, adresse globale (×2) et sortie ip -6 a, forme canonique sans zéro de tête.
- [gravité moyenne] content/m06/m06-c06.cours.js — `5e:7a01` (remplacer les 2 occurrences restantes) → `5d:1c3a` — étape c ; ligne « 24 derniers bits » et nœud sollicité, qui devient ff02::1:ff5d:1c3a.
- [gravité moyenne] content/m06/m06-c06.cours.js — `33:33:ff:5e:7a:01` → `33:33:ff:5d:1c:3a` — MAC multicast du nœud sollicité recalculée.
- [gravité moyenne] content/m06/m06-c06.cours.js — `bc:24:11 | 5e:7a:01` → `08:00:27 | 5d:1c:3a` — étape 1 du calcul EUI-64.
- [gravité moyenne] content/m06/m06-c06.cours.js — `bc:24:11:ff:fe:5e:7a:01` → `08:00:27:ff:fe:5d:1c:3a` — étape 2 du calcul EUI-64.
- [gravité moyenne] content/m06/m06-c06.cours.js — `bc:24:11:5e:7a:01` → `08:00:27:5d:1c:3a` — MAC citée « voir m06-c01 ».
- [gravité moyenne] content/m06/m06-c06.cours.js — `Premier octet bc` → `Premier octet 08` — étape 3 du calcul EUI-64.
- [gravité moyenne] content/m06/m06-c06.cours.js — `1011 1100` → `0000 1000` — 08 en binaire.
- [gravité moyenne] content/m06/m06-c06.cours.js — `1011 1110  = be` → `0000 1010  = 0a` — inversion du 7e bit de 08.
- [gravité moyenne] content/m06/m06-c06.cours.js — `ens18` (remplacer toutes les occurrences, 7) → `enp0s3` — interface VirtualBox ; aligne le cours sur le TP (`%enp0s3`).
- [gravité basse] content/m06/m06-c06.exos.js — `ens18` (remplacer les 2 occurrences du quiz) → `enp0s3` — cohérence avec le cours corrigé et le TP du même fichier.

## Erreurs techniques et renvois
- [gravité moyenne] content/m06/m06-c05.cours.js — `FW-SIE-01 : VPN des télétravailleurs (voir m05-c04 et m13-c04)` → `FW-SIE-01 : VPN des télétravailleurs (voir m13-c04)` — m05-c04 traite d'Ethernet, des adresses MAC et d'ARP, pas des VPN.
- [gravité moyenne] content/m06/m06-c04.cours.js — `se résumeraient exactement en <code>10.10.0.0/17</code>` → `auraient pour plus court résumé <code>10.10.0.0/17</code>, résumé trop large (128 /24 couverts pour 5 utilisés)` — le cours définit un résumé exact comme couvrant « ni plus ni moins » les réseaux voulus ; le /17 n'est pas exact.
- [gravité moyenne] content/m06/m06-c05.exos.js — `no ip nat inside source list 1 interface GigabitEthernet0/1 overload` → `do clear ip nat translation *` + saut de ligne + `no ip nat inside source list 1 interface GigabitEthernet0/1 overload` — après l'étape précédente des traductions dynamiques existent : IOS demande « Dynamic mapping in use, do you want to delete all entries? [no] » et Packet Tracer refuse la suppression tant qu'elles ne sont pas vidées.
- [gravité basse] content/m06/m06-c05.exos.js — `(supprimez la règle de pool et remettez la ligne` → `(videz les traductions avec clear ip nat translation *, supprimez la règle de pool et remettez la ligne` — même refus lors de la suppression de la règle de pool en cours d'usage.
- [gravité moyenne] content/m06/m06-c02.exos.js — `Configuration B : gardez l'adresse <code>10.10.10.123</code> et remplacez le masque par <code>255.255.255.128</code>.` → `Configuration B : gardez l'adresse <code>10.10.10.123</code>, remplacez le masque par <code>255.255.255.128</code> et videz le champ Passerelle par défaut : 10.10.10.254 n'appartient pas à 10.10.10.0/25 et Windows afficherait un avertissement (la passerelle doit être dans le réseau du poste, m06-c01).` — la configuration B garde la passerelle .254 hors du /25, contrairement à la règle du cours ; l'apprenant rencontre un avertissement non expliqué.
- [gravité basse] content/m06/m06-c03.exos.js — ` (sauf le dernier octet de la diffusion, qui vaut toujours 255)` → `` (supprimer, espace initiale comprise) — parenthèse contradictoire : il n'y a pas d'exception, tous les octets d'hôte valent 255 dans la diffusion.

## Cohérence entre modules
- [gravité moyenne] content/m05/m05-projet.js — `10.10.20.117` (remplacer toutes les occurrences) → `10.10.20.123` — PC-SIE-012 a l'adresse 10.10.20.123 dans tout m06 (une cinquantaine d'occurrences) et 10.10.20.117 seulement dans m05-projet ; aucune autre machine n'utilise .123 en m05. Signalé aussi par l'agent exercices (exos-m06.md). Après correction, le « second poste » 10.10.20.117 de m06-c05 ne crée plus d'ambiguïté.

## Points vérifiés sans erreur (notes de l'agent exercices)
- Projet : hypothèses Valence, zones 172.16.60.0/24 (VLSM, blocs libres, résumé /20 trop large), publications .12/.13, plan IPv6 (d050 à d063, ff00/ff04/ff08/ff12) : calculs justes, formes canoniques correctes ; présentées comme hypothèses de projet, conformes au §10.
- m06-c06.exos : formes canoniques, EUI-64 (00:1a:2b…, 3c:52:82…, 52:54:00:12:34:56, c0:a5:11:8d:2e:04), nœuds sollicités, plan /56 : justes.

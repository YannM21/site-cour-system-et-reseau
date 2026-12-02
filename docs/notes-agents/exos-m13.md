# Notes de l'agent exercices m13

## m13-c01 (exos)
- Testé : blocs Bash `bash -n` OK ; bloc PowerShell (Get-NetTCPConnection, Get-LocalGroupMember -SID) : analyseur 5.1 OK. Aucune sortie d'outil publiée.
- Scores CVSS 3.1 des vecteurs de l'exercice 3 (9,8 ; 7,5 ; 7,8 ; 8,8) : valeurs standard de la calculatrice FIRST, non recalculées par script.
- Ajout hors §10 : entreprise fictive « Négoce Alpin » (exercice 4) ; adresse de signalement `securite@durand-transports.example` reprise du cours.
- Point incertain : « une installation Debian minimale (SSH + utilitaires usuels) n'expose en général que SSH » (TP étape 6), formulé avec « en général ».

## m13-c02 (exos)
- Testé : blocs Bash `bash -n` OK, blocs PowerShell analyseur 5.1 OK.
- Sorties « exemple représentatif » (non exécutées) : exercice 2 (Get-MpComputerStatus, Get-NetFirewallProfile, Get-BitLockerVolume, Get-WindowsOptionalFeature sur PC-SIE-012) ; exercice 4 (`ss -tulpn` avec avahi-daemon et cups).
- Ajout hors §10 : VM `SRV-ARCH01` (Debian 12, paie archivée), exercice 5.
- **Incohérence entre cours** : m13-c02 utilise `OU=Postes,DC=ad,DC=durand-transports,DC=example` pour LAPS, m13-c05 `OU=Postes,OU=Siege,DC=...`. Les exos c02 reprennent le chemin de c02. Proposition : aligner c02 sur c05.
- Points incertains : la protection contre les falsifications ne se réactive pas par script local (Sécurité Windows ou console de gestion) — d'après la documentation Microsoft, non testé ; `augenrules --load` cité dans une correction (hors cours, mentionné comme alternative au redémarrage).

## m13-c03 (exos)
- Testé : blocs PowerShell analyseur 5.1 OK ; blocs Bash `bash -n` OK. Le fichier nftables de SRV-SAV01 (exercice 5) n'a pas pu être vérifié par `nft -c` (pas de Linux) : calqué sur celui du cours, avec `ip saddr 10.10.10.40 icmp type echo-request accept`.
- Ajouts hors §10 : réseaux internes VirtualBox `LAB-U` (utilisateurs) et `LAB-S` (serveurs), `LAB-DMZ` en option ; agent de supervision sur TCP 10050 (donné dans l'énoncé, exercice 4).
- Points incertains : libellés de l'interface web d'OPNsense décrits de façon générique (menus des règles, vue en direct des journaux, table des états, règle anti-verrouillage, règle LAN « tout autoriser » créée par défaut), non vérifiés sur une version précise.

## m13-c04 (exos)
- Sorties réelles (OpenSSL 3.2.4, Git Bash, 23/11/2026) : `sha256sum` des deux fichiers de commande (exercice 2 ; le marqueur `*` propre à Windows remplacé par deux espaces, format Linux) ; `openssl x509 -noout -subject -issuer -dates -ext subjectAltName`, `openssl verify` avec erreurs 20, 64 (`-verify_ip`), 10 (`-attime 1830297600` = 2028-01-01 00:00 UTC), 62 (hostname mismatch, cité dans le quiz).
- Calculs par script node (`durees.js`) : renouvellements par an (398 j → 1, 200 → 2, 100 → 4, 47 → 8) ; 10 personnes → 45 clés, 50 → 1 225.
- Blocs PowerShell analyseur 5.1 OK, Bash `bash -n` OK. WireGuard non exécuté (pas de `wg`).
- Ajouts hors §10 : VM de TP `VPN-LABO` et `CLIENT-VPN` ; fichier hosts de PC-SIE-012 pour `tournees.ad.durand-transports.example`.
- Points incertains : libellés des messages de journaux IPsec (« no proposal chosen », « traffic selectors unacceptable »), formulés comme variables selon les constructeurs ; « le navigateur de bureau retrouve parfois l'intermédiaire » (récupération AIA), formulé prudemment.

## m13-c05 (exos)
- Calculs d'entropie par script node (`entropie.js`) : 94^8 ≈ 52,4 bits ; 26^10 ≈ 47 bits ; 94^12 ≈ 78,7 ; 7776^6 ≈ 77,5 ; 7776^7 ≈ 90,5 ; 94^16 ≈ 104,9. Temps moyen à 10^10 essais/s (hypothèse de l'énoncé) : 8 car. ≈ 85 h ; 10 minuscules ≈ 2 h ; 12 car. ≈ 750 000 ans.
- Blocs PowerShell analyseur 5.1 OK (non exécutés : pas d'AD) ; bloc Bash `bash -n` OK.
- Sortie « exemple représentatif » : exercice 6 (Search-ADAccount, Get-ADGroupMember) ; comptes fictifs ajoutés hors §10 : `stage.expl`, `test.migr`, `k.morel` (Karine Morel), `svc-sauvegarde`, `GG_Commercial` (TP).
- Points incertains (d'après la documentation, non testés) : `Get-ADUserResultantPasswordPolicy` ne renvoie rien quand seule la stratégie du domaine s'applique ; refus de `Set-ADAccountPassword -Reset` sous 16 caractères ; `krbtgt` listé parmi les comptes à SPN (il porte le SPN kadmin/changepw) ; entropie affichée par KeePassXC.

## m13-c06 (exos)
- Blocs PowerShell analyseur 5.1 OK, Bash `bash -n` OK. Get-WinEvent sur le journal Sécurité non exécuté (droits) ; le TP fait vérifier l'index 5 de 4625 sur un événement réel avant usage.
- Sortie « exemple représentatif » : tableau d'événements de SRV-DC01 (exercice 3), compte fictif `svc-maj`, service « UpdateHelper ».
- Calcul d'échéance : certitude le mardi 24/11/2026 15 h → CNIL au plus tard vendredi 27/11/2026 15 h.
- Points incertains : `auditpol /get /category:*` cité pour vérifier l'audit des ouvertures de session ; affichage « disabled » de `show interfaces status` pour un port en shutdown (Packet Tracer) ; `sudo tee` pour écrire sur le support de preuves (le `>` du cours sous sudo échouerait si /mnt/preuves n'est pas inscriptible par l'utilisateur : **remarque sur m13-c06**, bloc `sudo journalctl ... > /mnt/preuves/...` : la redirection est faite par le shell de l'utilisateur, pas par sudo ; proposer `| sudo tee`). De même `sha256sum ... >> /mnt/preuves/empreintes.txt`.

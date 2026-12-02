# Notes du rédacteur m13 (c04, c05, c06)

## m13-c04 — Chiffrement, certificats, PKI et VPN

### Ajouts au référentiel (hors §10)
- VPN des télétravailleurs sur `203.0.113.11` (`vpn.durand-transports.example`), repris de m06-c05 (bloc /29 `203.0.113.8/29`). **Incohérence signalée** : m09-c02.exos.js (enregistrement A) place `vpn` sur `203.0.113.10`.
- Réseau des clients VPN : `10.10.60.0/24` (passerelle WireGuard de laboratoire `10.10.60.1`, portable de l.petit `10.10.60.12`).
- Adresse publique hypothétique de l'accès 4G de secours de l'agence : `198.51.100.20` (tunnel IPsec FW-SIE-01 ↔ RT-GRE-01 sur la liaison de secours de m08-c02).
- Portail clients : `www.durand-transports.example` sur SRV-WEB01 (DMZ, m13-c03) ; application interne des tournées : `tournees.ad.durand-transports.example` (SRV-LNX01).
- Autorité de laboratoire openssl : « Durand AC Labo ».

### Testé
- `sha256sum`, `certutil -hashfile` (sortie française réelle), chaîne openssl complète (racine, CSR, signature, `openssl verify` OK puis erreur 20) : sorties réelles, OpenSSL 3.2.4.
- `openssl s_client -brief` exécuté sur un site public ; la sortie publiée, renommée vers www.durand-transports.example, est marquée « exemple représentatif ».
- Blocs PowerShell : analyseur Windows PowerShell 5.1 OK ; `Get-ChildItem Cert:\LocalMachine\...` exécuté. Blocs bash : `bash -n` OK (le bloc nginx est de la configuration, pas du Bash).

### Exemples représentatifs / non exécutés
- Configuration WireGuard (wg absent) d'après la documentation officielle ; certbot (commandes Debian standard) non exécuté.

### Points incertains
- Calendrier CA/B Forum (ballot SC-081v3, avril 2025) : 200 j depuis le 15/03/2026, 100 j en mars 2027, 47 j en mars 2029 — formulé avec « peut encore évoluer ».
- Let's Encrypt : 45 jours d'ici 2028 (annonce de décembre 2025), certificats de 6 jours en option, fin de l'OCSP en 2025.
- Dépréciation de PPTP/L2TP dans Windows Server (annonce Microsoft 2024), formulée prudemment.
- Longueur ramenée à environ 4 900 mots de prose hors code (5 300 au compteur du validateur, qui inclut les blocs de code).

## m13-c05 — Identités, mots de passe et MFA

### Ajouts au référentiel (hors §10)
- PSO `PSO-Administrateurs` (priorité 10, 16 caractères, historique 24, validité 365 j, verrouillage 10 échecs / 15 min) appliquée à « Admins du domaine » et `GG_Helpdesk`.
- Salarié fictif sortant `m.roux` (Marc Roux, Commercial) ; prestataire `presta.lefevre` ; ticket RH 2026-1184.
- Délégation LAPS : `GG_Helpdesk` sur `OU=Postes,OU=Siege,...`.
- Dans le schéma de tiering, l'hyperviseur SRV-HV01 est classé niveau 0, puisqu'il héberge les contrôleurs de domaine virtualisés.

### Vérifié
- NIST SP 800-63B rév. 4 (pages.nist.gov, §3.1.1.2) : 15 car. seul / 8 avec MFA, ≥ 64 acceptés, pas de composition, pas de rotation, liste d'interdits, gestionnaires et collage autorisés, PSTN « restreint ».
- CNIL (recommandation 2022) : 80 bits ; 12 car. 4 types, 14 car. 3 types, 7 mots ; renouvellement maintenu pour les comptes à privilèges.
- Calculs d'entropie du schéma (python). `[datetime]'31/03/2027'` échoue (RuntimeException) en PowerShell 5.1 : date écrite au format ISO.
- Blocs PowerShell : analyseur 5.1 OK (non exécutés : pas d'AD).

### Points incertains
- Paramètres de Set-LapsADReadPasswordPermission / Find-LapsADExtendedRights et nom du paramètre GPO « actions post-authentification » : d'après la documentation, non exécutés.
- Nom français « Administrateurs de l'entreprise » et « Utilisateurs protégés » ; correspondance de nombres imposée par Microsoft en 2023 ; cas réel 2022 (lassitude MFA) anonymisé.
- m04-c04 renvoie à m13-c05 pour LAPS : le déploiement est dans m13-c02, c05 ne traite que lecture, audit et rotation.

## m13-c06 — Réponse à incident et cadre réglementaire

### Ajouts au référentiel (hors §10)
- PC-SIE-012 raccordé au port Fa0/12 de SW-SIE-01 (nommage repris de m07) (hypothèse pour l'exemple d'isolement).
- Support de preuves `E:\Incident-2026-11\` (Windows) et `/mnt/preuves/` (Linux).

### Vérifié / testé
- Blocs PowerShell : analyseur 5.1 OK ; bloc bash : `bash -n` OK. Get-WinEvent non exécutable sur le journal Sécurité (droits) : l'index 5 de Properties (TargetUserName) pour 4625 vient du schéma documenté de l'événement.
- NIS 2 : annexe I transport routier = autorités routières et exploitants de STI ; annexe II = services postaux et d'expédition ; délais 24 h / 72 h / 1 mois (art. 23).
- Transposition française : projet de loi « Résilience » adopté en première lecture à l'Assemblée nationale mi-novembre 2026 selon la presse spécialisée, non promulgué : formulé « poursuivait son examen, pas encore promulguée ».

### Points incertains
- Article L12-10-1 du Code des assurances (plainte sous 72 h, loi LOPMI 2023) ; 17Cyber lancé fin 2024 ; conservation des données de connexion d'un an (CPCE et décret de 2021) ; procédure d'adoption de la charte (CSE, inspection du travail) : formulations prudentes.
- Renvoi au tableau d'hygiène : m15-c04 cité pour les procédures (chapitre dont le fichier est à réécrire).
- **Incohérences dans d'autres chapitres** : m12-c01 affirme que « le transport routier fait partie des secteurs visés » par NIS 2 (inexact pour un transporteur de marchandises : seuls les autorités routières et les exploitants de STI sont visés) ; m12-c04 renvoie à m10-c07 pour la procédure krbtgt, que m10-c07 ne contient pas (elle est désormais dans m13-c06).

## Corrections après relecture interne
- c06 : catégories NIS 2 corrigées (essentielle = grande entreprise de l'annexe I ; moyenne de l'annexe I et entreprises de l'annexe II = importantes).
- c05 : « 240 caractères » du mot de passe gMSA supprimé (la documentation parle de 240 octets) ; expiration d'un compte prestataire fixée au 2027-04-01 (Set-ADAccountExpiration expire à 0 h du jour indiqué, comportement d'après la documentation, non testé).
- Schémas SVG non rendus visuellement : libellés longs raccourcis par précaution (c04 chaîne de confiance, c05 tiering, c06 cycle) ; à contrôler à l'affichage lors de la relecture.
- ANSSI « Recommandations relatives à l'authentification multifacteur et aux mots de passe » : citée sans chiffre (document non consulté), seule la CNIL et le NIST sont chiffrés.

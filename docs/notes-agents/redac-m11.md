# Notes du rédacteur m11 (c04 à c06)

## m11-c04 — Réseaux virtuels, snapshots et modèles
### Ajouts au référentiel (hors §10)
- Hyper-V SRV-HV01 : commutateur `vSwitch-Externe` en équipe SET (cartes « Ethernet 1 », « Ethernet 2 ») ; carte d'administration de l'hôte = « vEthernet (vSwitch-Externe) » en VLAN 99 ; VM serveurs en accès VLAN 10. VM fictive `LAB-FW01` (pare-feu virtuel en trunk 10,20,99).
- Commutateur interne `NAT-Lab` + NetNat `192.168.100.0/24` (hôte 192.168.100.1).
- Proxmox : pont isolé `vmbr1` (bridge-ports none) ; MAC d'exemple de la VM 110 `BC:24:11:6A:2F:10` ; modèle VMID 9000 `tpl-debian13` (image debian-13-genericcloud-amd64.qcow2) ; clone complet 111 `SRV-WEB02` 10.10.10.61 ; clone lié 150 `LAB-LNX01`.
- VirtualBox : réseau NAT `NatLab` 192.168.15.0/24 (valeur reprise de l'exemple du manuel) ; VM `DEB-TEST` (NAT, redirection 2222→22) ; clone lié `LAB-LNX02` ; instantané `avant-tp-m11`.
- Modèles Hyper-V : `D:\Modeles\WS2025-Std-2026-11.vhdx`, `D:\Modeles\W11-Ent-2026-11.vhdx` ; ticket fictif 5210.

### Sorties « exemple représentatif »
- `Get-VMNetworkAdapterVlan -VMName SRV-FIC01` (nom de carte « Carte réseau » sur hôte en français : non vérifié).

### Points incertains (de mémoire, non exécutables ici)
- Préfixe MAC Proxmox `bc:24:11` (versions récentes, depuis PVE 8.1 environ).
- `qm set --net0` sans MAC qui génère une nouvelle MAC : comportement connu, non testé.
- Événement 2095 (détection USN rollback), protection VM-GenerationID depuis Windows Server 2012, option `vmgenid` Proxmox : de mémoire.
- Une seule NetNat par hôte « en pratique » : documentation Microsoft (WinNAT), formulé prudemment.
- `VBoxManage` : `--nat-network2` (forme VirtualBox 7) et `--options=Link` ; table des modes vérifiée sur le manuel VirtualBox (networkingdetails).
- `qm set --scsi0 local-lvm:0,import-from=...` (Proxmox 8) ; nom exact de l'image Debian cloud à vérifier.
- Clés d'hôte SSH régénérées sur Debian seulement avec cloud-init (sinon dpkg-reconfigure openssh-server) : de mémoire.
- Blocs Bash : `bash -n` OK ; blocs PowerShell : analyseur 5.1 OK (0 erreur).

## m11-c05 — Conteneurs et Docker : les bases
### Ajouts au référentiel (hors §10)
- VM de test `SRV-DOCK01` (Debian 13, 10.10.10.70, VLAN 10) ; conteneurs `web` (nginx:stable, 8080), `db` (postgres:17, volume `pgdata`), `adminer` (127.0.0.1:8081), réseau `appnet` ; projet `/srv/consignes` (image `consignes:1.0`, port 8090) et `/srv/outil-test/compose.yaml` ; secret `/root/secrets/pg.txt` ; courriel `informatique@durand-transports.example`.

### Sorties « exemple représentatif »
- `docker ps` (colonnes et format PORTS avec `[::]:8080->80/tcp` : de mémoire, versions récentes de Docker).

### Points incertains
- Méthode d'installation docker-ce (keyring `/etc/apt/keyrings/docker.asc`, fichier deb822 `docker.sources`, paquets, conflits) : vérifiée sur docs.docker.com/engine/install/debian (novembre 2026). Debian 13 listé.
- Paquet `docker.io` de Debian 13 : version et paquet fournissant le plugin Compose non vérifiés ; formulé prudemment.
- Plages par défaut des réseaux Docker (172.17.0.0/16 puis 172.18 à 172.31, puis 192.168.x) : de mémoire ; paramètres `bip` et `default-address-pools` de daemon.json.
- Docker et nftables : « iptables ou nftables selon la version » formulé prudemment (la doc de novembre 2026 ne supporte que iptables-nft / iptables-legacy et la chaîne DOCKER-USER).
- Chemin des données PostgreSQL 17 `/var/lib/postgresql/data` (change annoncé pour les versions majeures récentes, d'où la mise en garde).
- docker-compose v1 abandonné depuis 2023 : de mémoire. Attribut `version:` obsolète avec avertissement : vérifié (docs.docker.com, compose-file/version-and-name). `docker system prune --volumes` ne supprime que les volumes anonymes (vérifié) : le cours cite `docker volume prune -a` pour les volumes nommés (option `-a` de mémoire, Docker 23+). Dockerfile et compose.yaml relus (FROM/LABEL/COPY/EXPOSE, depends_on liste courte, interpolation `${VAR}` via `.env`).
- Limite de téléchargements anonymes Docker Hub : mentionnée sans chiffre.
- Cas réel MongoDB / ufw : scénario typique, pas d'entreprise réelle nommée.
- Blocs Bash : `bash -n` OK (7 blocs).

## m11-c06 — Introduction au cloud (IaaS, PaaS, SaaS)
### Ajouts au référentiel (hors §10)
- Transports Durand : architecture hybride, AD synchronisé vers Entra ID par Entra Connect Sync ; messagerie et bureautique en Microsoft 365 ; UPN `j.martin@durand-transports.example` (suffixe du domaine public).

### Points incertains (à revérifier avant publication)
- SecNumCloud fin 2026 : OVHcloud, 3DS Outscale, Cloud Temple, Numspot, S3NS (PREMI3NS, qualifiée le 17/12/2025 selon Thales) cités comme qualifiés ; Bleu « annoncée ou en cours » ; renouvellement Outscale annoncé jusqu'à nov. 2026 (à vérifier) ; la liste officielle ANSSI n'a pas pu être consultée directement. Le cours renvoie à la liste ANSSI.
- Data Act applicable depuis le 12/09/2025, suppression des frais de changement prévue au 12/01/2027 ; loi SREN (2024) : de mémoire, formulé sans détail.
- Retrait des modules MSOnline et AzureAD (2025) : de mémoire. Cmdlets Get-MgUser / Get-MgUserLicenseDetail : analyseur 5.1 OK, non exécutés (pas de locataire).
- Délais de rétention Microsoft 365 après suppression (« quelques semaines », 30 jours environ) : formulé prudemment.
- VM Azure arrêtée depuis l'invité restant « allouée » et facturée : comportement documenté par Microsoft, de mémoire. Tarif horaire de 0,10 € explicitement hypothétique ; montant du cas réel (1 800 €) fictif.
- Rôles Entra cités : « administrateur du support technique » (Helpdesk Administrator) et « administrateur des utilisateurs » : noms français de mémoire.
- c05 : adm.dupont ajouté au groupe docker sur SRV-DOCK01 (dit dans le cours) ; secret dans $HOME/secrets/pg.txt (chmod 600).

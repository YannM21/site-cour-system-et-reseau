# Notes de l'agent « examen final »

Fichier produit : `content/examen/examen-final.js` (60 questions, 4 par module, 3 cas pratiques).

## Incohérences repérées entre le référentiel (§10) et les cours
1. **DMZ hors référentiel** : m06-c04, m06-c05 et m13-c03 utilisent une DMZ `172.16.50.0/24` avec `SRV-WEB01` en `172.16.50.10`, absents du §10 du cahier des charges. L'examen ne s'appuie pas sur SRV-WEB01. À ajouter au §10 si la DMZ est conservée.
2. **VLAN 998 PARKING et 999 NATIF** (m07-c03) et **liaison de transit `10.255.0.4/30` RT-SIE-01 .5 / FW-SIE-01 .6** (m06-c04, m08) : absents du §10. L'examen les reprend tels que les cours les enseignent ; à ajouter au §10.
3. **`10.255.0.8/30` à double usage** : le projet m06 l'attribue (avec `10.30.0.0/16`) au site hypothétique de Valence, alors que m08-c02 s'en sert comme liaison de secours. Pour éviter le conflit, le cas pratique « nouvelle agence » de l'examen utilise un site de Chambéry en `10.40.0.0/16` et la liaison `10.255.0.16/30`, posés comme hypothèses dans l'énoncé (convention de m06-c04 : un /16 par site, un /24 par VLAN, passerelle en .254, liaisons /30 dans 10.255.0.0/16).

## Points incertains
4. Contrôle de doublon par script contre les 1 124 questions de quiz existantes (tous les fichiers exos présents) : aucune reprise mot pour mot ; trois questions de calcul (bande passante DDR5, réseau et diffusion d'un /20) reprennent le type d'un exercice de quiz avec d'autres valeurs. Commandes citées dans les corrigés mais absentes des cours : `Add-DhcpServerv4FailoverScope`, `ipconfig /registerdns`, `Disconnect-VMNetworkAdapter`, `Disable-ADAccount` (cmdlets standard, à confirmer en relecture). Les sorties de commande des cas pratiques sont marquées « exemple représentatif » (non issues d'une exécution réelle).

## Besoins non couverts par le site
5. Le site n'affiche pas de barème pour les cas pratiques : le barème indicatif est donc intégré au HTML du corrigé (tableau). Le score de l'examen ne compte que les 60 questions ; les cas pratiques sont auto-évalués.

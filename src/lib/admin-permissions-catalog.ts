/**
 * Copie du catalogue backend (`AppPermissions`) — utilisé si l’API ne renvoie pas
 * `permissions` / `permissionCategories`.
 */
export const STATIC_PERMISSION_CATALOG: Array<{ code: string; label: string }> = [
  { code: "VoirTableauBordManager", label: "Voir tableau de bord manager" },
  { code: "AssignerInterventions", label: "Assigner / réaffecter des interventions" },
  { code: "VoirPlanningInterventions", label: "Voir le planning des interventions" },
  { code: "VoirEquipesPlanningDetail", label: "Voir le détail planning par équipe" },
  { code: "ExporterTableauxBord", label: "Exporter tableaux de bord et indicateurs" },
  { code: "ValiderLotsEquipements", label: "Valider lots ou périmètres équipements" },
  { code: "CommenterSuiviMaintenanceManager", label: "Commenter le suivi maintenance (manager)" },
  { code: "RecevoirNotifications", label: "Recevoir les notifications" },
  { code: "ValiderMaintenanceCouts", label: "Valider maintenance (coûts)" },
  { code: "RefuserMaintenance", label: "Refuser une maintenance" },
  { code: "VoirHistoriqueComplet", label: "Voir historique complet" },
  { code: "GenererRapports", label: "Générer rapports" },
  { code: "VoirAlertes", label: "Voir alertes" },
  { code: "AccederParametresApplication", label: "Accéder aux paramètres application (admin)" },
  { code: "VoirListeEquipements", label: "Voir liste équipements" },
  { code: "AjouterEquipement", label: "Ajouter équipement" },
  { code: "ModifierEquipement", label: "Modifier équipement" },
  { code: "SupprimerEquipement", label: "Supprimer équipement" },
  { code: "AccederDocumentationTechnique", label: "Accéder documentation technique" },
  {
    code: "DeclarerPanneMecaniqueHydraulique",
    label: "Déclarer panne mécanique / hydraulique / pneumatique",
  },
  {
    code: "ConsulterDocumentationFluidesTechniques",
    label: "Consulter docs fluides techniques (hydraulique, pneumatique)",
  },
  { code: "SaisirMesuresEquipementsRotatifs", label: "Saisir mesures équipements rotatifs / levage" },
  { code: "IntervenirTableauElectrique", label: "Intervenir sur tableau électrique BT" },
  { code: "GererArmoiresElectriques", label: "Gérer armoires électriques et protections" },
  { code: "AccederAutomateProgrammationLecture", label: "Accéder automates (lecture / diagnostic)" },
  { code: "ConsulterInstrumentationTerrain", label: "Consulter instrumentation & régulation terrain" },
  { code: "ModifierConsignesAutomateNiveau1", label: "Modifier consignes automate (niveau 1)" },
  { code: "AccederDocumentationCourantsFaibles", label: "Accéder documentation courants faibles / VDI" },
  { code: "IntervenirPlomberieCvc", label: "Intervenir plomberie & CVC" },
  { code: "GererFluidesFrigorifiques", label: "Gérer fluides frigorifiques / froid" },
  { code: "DeclarerPanneFluidesBatiment", label: "Déclarer panne fluides bâtiment (CVC, plomberie)" },
  { code: "ConsulterPlansCvcBatiment", label: "Consulter plans CVC & fluides bâtiment" },
  { code: "IntervenirEtancheiteToiture", label: "Intervenir étanchéité / enveloppe" },
  {
    code: "IntervenirSecondOeuvreBatiment",
    label: "Interventions second œuvre (menuiserie, maçonnerie légère)",
  },
  { code: "ConsulterPlansFinitions", label: "Consulter plans & cahiers des charges finitions" },
  {
    code: "ValiderReceptionTravauxSecondOeuvre",
    label: "Valider réception travaux second œuvre",
  },
  {
    code: "SaisirCompteRenduPeintureMaconnerie",
    label: "Saisir compte-rendu peinture / maçonnerie industrielle",
  },
  { code: "VoirTableauBordTechnicien", label: "Voir tableau de bord technicien" },
  { code: "DeclarerNouvellePanne", label: "Déclarer nouvelle panne" },
  { code: "AjouterPiecesUtilisees", label: "Ajouter pièces utilisées" },
  { code: "VoirInterventionsAssignees", label: "Voir interventions assignées" },
  { code: "ModifierStatutIntervention", label: "Modifier statut intervention" },
  { code: "VoirHistoriquePerso", label: "Voir historique perso" },
];

export const STATIC_PERMISSION_CATEGORIES: Array<{
  code: string;
  label: string;
  permissionCodes: string[];
}> = [
  {
    code: "PilotageManager",
    label: "Pilotage Manager",
    permissionCodes: [
      "VoirTableauBordManager",
      "AssignerInterventions",
      "VoirPlanningInterventions",
      "VoirEquipesPlanningDetail",
      "ExporterTableauxBord",
      "ValiderLotsEquipements",
      "CommenterSuiviMaintenanceManager",
      "RecevoirNotifications",
    ],
  },
  {
    code: "Administration",
    label: "Administration",
    permissionCodes: [
      "ValiderMaintenanceCouts",
      "RefuserMaintenance",
      "VoirHistoriqueComplet",
      "GenererRapports",
      "VoirAlertes",
      "AccederParametresApplication",
    ],
  },
  {
    code: "MecaniqueFluidesTech",
    label: "Mécanique & fluides techniques",
    permissionCodes: [
      "VoirListeEquipements",
      "AjouterEquipement",
      "ModifierEquipement",
      "SupprimerEquipement",
      "AccederDocumentationTechnique",
      "DeclarerPanneMecaniqueHydraulique",
      "ConsulterDocumentationFluidesTechniques",
      "SaisirMesuresEquipementsRotatifs",
    ],
  },
  {
    code: "ElectriciteAutomateNum",
    label: "Électricité, automate & numérique",
    permissionCodes: [
      "IntervenirTableauElectrique",
      "GererArmoiresElectriques",
      "AccederAutomateProgrammationLecture",
      "ConsulterInstrumentationTerrain",
      "ModifierConsignesAutomateNiveau1",
      "AccederDocumentationCourantsFaibles",
    ],
  },
  {
    code: "FluidesBatimentEnveloppe",
    label: "Fluides bâtiment & enveloppe",
    permissionCodes: [
      "IntervenirPlomberieCvc",
      "GererFluidesFrigorifiques",
      "DeclarerPanneFluidesBatiment",
      "ConsulterPlansCvcBatiment",
      "IntervenirEtancheiteToiture",
    ],
  },
  {
    code: "SecondOeuvreFinitions",
    label: "Second œuvre & finitions",
    permissionCodes: [
      "IntervenirSecondOeuvreBatiment",
      "ConsulterPlansFinitions",
      "ValiderReceptionTravauxSecondOeuvre",
      "SaisirCompteRenduPeintureMaconnerie",
    ],
  },
  {
    code: "TechnicienInterventionsCommunes",
    label: "Interventions technicien (commun)",
    permissionCodes: [
      "VoirTableauBordTechnicien",
      "DeclarerNouvellePanne",
      "AjouterPiecesUtilisees",
      "VoirInterventionsAssignees",
      "ModifierStatutIntervention",
      "VoirHistoriquePerso",
    ],
  },
];

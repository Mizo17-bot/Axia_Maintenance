namespace AxiaMaintenance.Api.Models;

/// <summary>Permissions fines (codes stables) assignables par rôle.</summary>
public static class AppPermissions
{
    /// <summary>Regroupement métier pour l’UI administration (chaque permission apparaît une seule fois).</summary>
    public sealed record Category(string Code, string Label, IReadOnlyList<string> PermissionCodes);

    /// <summary>
    /// Domaines : pilotage manager, administration, puis regroupements proches des domaines d’intervention technicien,
    /// plus un bloc commun pour les actions terrain partagées.
    /// </summary>
    public static readonly IReadOnlyList<Category> Categories =
    [
        new("PilotageManager", "Pilotage Manager",
        [
            "VoirTableauBordManager",
            "AssignerInterventions",
            "VoirPlanningInterventions",
            "VoirEquipesPlanningDetail",
            "ExporterTableauxBord",
            "ValiderLotsEquipements",
            "CommenterSuiviMaintenanceManager",
            "RecevoirNotifications"
        ]),
        new("Administration", "Administration",
        [
            "ValiderMaintenanceCouts",
            "RefuserMaintenance",
            "VoirHistoriqueComplet",
            "GenererRapports",
            "VoirAlertes",
            "AccederParametresApplication"
        ]),
        new("MecaniqueFluidesTech", "Mécanique & fluides techniques",
        [
            "VoirListeEquipements",
            "AjouterEquipement",
            "ModifierEquipement",
            "SupprimerEquipement",
            "AccederDocumentationTechnique",
            "DeclarerPanneMecaniqueHydraulique",
            "ConsulterDocumentationFluidesTechniques",
            "SaisirMesuresEquipementsRotatifs"
        ]),
        new("ElectriciteAutomateNum", "Électricité, automate & numérique",
        [
            "IntervenirTableauElectrique",
            "GererArmoiresElectriques",
            "AccederAutomateProgrammationLecture",
            "ConsulterInstrumentationTerrain",
            "ModifierConsignesAutomateNiveau1",
            "AccederDocumentationCourantsFaibles"
        ]),
        new("FluidesBatimentEnveloppe", "Fluides bâtiment & enveloppe",
        [
            "IntervenirPlomberieCvc",
            "GererFluidesFrigorifiques",
            "DeclarerPanneFluidesBatiment",
            "ConsulterPlansCvcBatiment",
            "IntervenirEtancheiteToiture"
        ]),
        new("SecondOeuvreFinitions", "Second œuvre & finitions",
        [
            "IntervenirSecondOeuvreBatiment",
            "ConsulterPlansFinitions",
            "ValiderReceptionTravauxSecondOeuvre",
            "SaisirCompteRenduPeintureMaconnerie"
        ]),
        new("TechnicienInterventionsCommunes", "Interventions technicien (commun)",
        [
            "VoirTableauBordTechnicien",
            "DeclarerNouvellePanne",
            "AjouterPiecesUtilisees",
            "VoirInterventionsAssignees",
            "ModifierStatutIntervention",
            "VoirHistoriquePerso"
        ])
    ];

    /// <summary>Catalogue complet (libellés FR).</summary>
    public static readonly IReadOnlyList<(string Code, string Label)> All =
    [
        ("VoirTableauBordManager", "Voir tableau de bord manager"),
        ("AssignerInterventions", "Assigner / réaffecter des interventions"),
        ("VoirPlanningInterventions", "Voir le planning des interventions"),
        ("VoirEquipesPlanningDetail", "Voir le détail planning par équipe"),
        ("ExporterTableauxBord", "Exporter tableaux de bord et indicateurs"),
        ("ValiderLotsEquipements", "Valider lots ou périmètres équipements"),
        ("CommenterSuiviMaintenanceManager", "Commenter le suivi maintenance (manager)"),
        ("RecevoirNotifications", "Recevoir les notifications"),
        ("ValiderMaintenanceCouts", "Valider maintenance (coûts)"),
        ("RefuserMaintenance", "Refuser une maintenance"),
        ("VoirHistoriqueComplet", "Voir historique complet"),
        ("GenererRapports", "Générer rapports"),
        ("VoirAlertes", "Voir alertes"),
        ("AccederParametresApplication", "Accéder aux paramètres application (admin)"),
        ("VoirListeEquipements", "Voir liste équipements"),
        ("AjouterEquipement", "Ajouter équipement"),
        ("ModifierEquipement", "Modifier équipement"),
        ("SupprimerEquipement", "Supprimer équipement"),
        ("AccederDocumentationTechnique", "Accéder documentation technique"),
        ("DeclarerPanneMecaniqueHydraulique", "Déclarer panne mécanique / hydraulique / pneumatique"),
        ("ConsulterDocumentationFluidesTechniques", "Consulter docs fluides techniques (hydraulique, pneumatique)"),
        ("SaisirMesuresEquipementsRotatifs", "Saisir mesures équipements rotatifs / levage"),
        ("IntervenirTableauElectrique", "Intervenir sur tableau électrique BT"),
        ("GererArmoiresElectriques", "Gérer armoires électriques et protections"),
        ("AccederAutomateProgrammationLecture", "Accéder automates (lecture / diagnostic)"),
        ("ConsulterInstrumentationTerrain", "Consulter instrumentation & régulation terrain"),
        ("ModifierConsignesAutomateNiveau1", "Modifier consignes automate (niveau 1)"),
        ("AccederDocumentationCourantsFaibles", "Accéder documentation courants faibles / VDI"),
        ("IntervenirPlomberieCvc", "Intervenir plomberie & CVC"),
        ("GererFluidesFrigorifiques", "Gérer fluides frigorifiques / froid"),
        ("DeclarerPanneFluidesBatiment", "Déclarer panne fluides bâtiment (CVC, plomberie)"),
        ("ConsulterPlansCvcBatiment", "Consulter plans CVC & fluides bâtiment"),
        ("IntervenirEtancheiteToiture", "Intervenir étanchéité / enveloppe"),
        ("IntervenirSecondOeuvreBatiment", "Interventions second œuvre (menuiserie, maçonnerie légère)"),
        ("ConsulterPlansFinitions", "Consulter plans & cahiers des charges finitions"),
        ("ValiderReceptionTravauxSecondOeuvre", "Valider réception travaux second œuvre"),
        ("SaisirCompteRenduPeintureMaconnerie", "Saisir compte-rendu peinture / maçonnerie industrielle"),
        ("VoirTableauBordTechnicien", "Voir tableau de bord technicien"),
        ("DeclarerNouvellePanne", "Déclarer nouvelle panne"),
        ("AjouterPiecesUtilisees", "Ajouter pièces utilisées"),
        ("VoirInterventionsAssignees", "Voir interventions assignées"),
        ("ModifierStatutIntervention", "Modifier statut intervention"),
        ("VoirHistoriquePerso", "Voir historique perso")
    ];

    public static bool IsKnown(string code) =>
        !string.IsNullOrWhiteSpace(code) &&
        All.Any(x => x.Code.Equals(code.Trim(), StringComparison.Ordinal));
}

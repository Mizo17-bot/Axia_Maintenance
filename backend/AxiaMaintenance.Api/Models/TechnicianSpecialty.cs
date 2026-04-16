namespace AxiaMaintenance.Api.Models;

/// <summary>Codes stables stockés en base et dans le JWT (libellés FR côté UI).</summary>
public static class TechnicianSpecialty
{
    public const string Mecanicien = "Mecanicien";
    public const string Electricien = "Electricien";
    public const string Plombier = "Plombier";
    public const string Climatisation = "Climatisation";
    public const string Frigoriste = "Frigoriste";
    public const string Soudure = "Soudure";
    public const string Hydraulique = "Hydraulique";
    public const string Pneumatique = "Pneumatique";
    public const string Automatisme = "Automatisme";
    public const string Levage = "Levage";
    public const string Instrumentation = "Instrumentation";
    public const string CourantsFaibles = "CourantsFaibles";
    public const string Etancheite = "Etancheite";
    public const string PeintureIndustrielle = "PeintureIndustrielle";
    public const string Menuiserie = "Menuiserie";
    public const string Maconnerie = "Maconnerie";
    public const string InformatiqueIndustrielle = "InformatiqueIndustrielle";

    public static readonly IReadOnlyList<string> All =
    [
        Mecanicien,
        Electricien,
        Plombier,
        Climatisation,
        Frigoriste,
        Soudure,
        Hydraulique,
        Pneumatique,
        Automatisme,
        Levage,
        Instrumentation,
        CourantsFaibles,
        Etancheite,
        PeintureIndustrielle,
        Menuiserie,
        Maconnerie,
        InformatiqueIndustrielle
    ];

    public static readonly IReadOnlyDictionary<string, string> Labels =
        new Dictionary<string, string>(StringComparer.Ordinal)
        {
            [Mecanicien] = "Mécanicien",
            [Electricien] = "Électricien",
            [Plombier] = "Plombier",
            [Climatisation] = "CVC / climatisation",
            [Frigoriste] = "Froid industriel / frigoriste",
            [Soudure] = "Soudure / chaudronnerie",
            [Hydraulique] = "Hydraulique",
            [Pneumatique] = "Pneumatique",
            [Automatisme] = "Automatisme industriel",
            [Levage] = "Levage (pont roulant, palan…)",
            [Instrumentation] = "Instrumentation & régulation",
            [CourantsFaibles] = "Courants faibles / VDI",
            [Etancheite] = "Étanchéité / toiture",
            [PeintureIndustrielle] = "Peinture / sols industriels",
            [Menuiserie] = "Menuiserie / fermetures",
            [Maconnerie] = "Maçonnerie / gros œuvre",
            [InformatiqueIndustrielle] = "Informatique industrielle"
        };

    public static string LabelFor(string code) =>
        Labels.TryGetValue(code, out var label) ? label : code;

    public static bool IsKnown(string value) =>
        !string.IsNullOrWhiteSpace(value) &&
        value.Trim().Length >= 2;

    /// <summary>Pour JWT / login : au plus une entrée (première spécialité connue).</summary>
    public static List<string> ToSingleEntryList(IEnumerable<string>? source)
    {
        if (source is null)
            return new List<string>();
        foreach (var x in source)
        {
            var t = x?.Trim() ?? string.Empty;
            if (IsKnown(t))
                return new List<string> { t };
        }

        return new List<string>();
    }
}

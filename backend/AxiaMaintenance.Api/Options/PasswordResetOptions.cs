namespace AxiaMaintenance.Api.Options;

public sealed class PasswordResetOptions
{
    public const string SectionName = "PasswordReset";

    /// <summary>Durée de validité du jeton (UTC).</summary>
    public int TokenLifetimeMinutes { get; set; } = 60;

    /// <summary>Base URL du front (sans slash final) pour construire le lien de réinitialisation.</summary>
    public string FrontendBaseUrl { get; set; } = "http://localhost:3000";

    /// <summary>
    /// Si true, l’API peut renvoyer <c>resetUrl</c> dans la réponse « mot de passe oublié » lorsqu’un compte existe
    /// (utile sans serveur SMTP en développement). À désactiver en production.
    /// </summary>
    public bool ExposeResetLinkInResponse { get; set; }
}

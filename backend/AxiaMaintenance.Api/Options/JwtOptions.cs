namespace AxiaMaintenance.Api.Options;

public sealed class JwtOptions
{
    public const string SectionName = "Jwt";

    public string Issuer { get; set; } = string.Empty;
    public string Audience { get; set; } = string.Empty;
    public string SigningKey { get; set; } = string.Empty;
    public int AccessTokenMinutes { get; set; } = 60;
    /// <summary>Durée du JWT lorsque « Se souvenir de moi » est coché.</summary>
    public int AccessTokenRememberMeDays { get; set; } = 30;
}

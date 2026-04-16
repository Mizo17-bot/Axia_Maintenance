using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;

namespace AxiaMaintenance.Api.Models;

public static class UserRoles
{
    public const string Admin = "Admin";
    public const string Technicien = "Technicien";
    public const string Manager = "Manager";

    public static readonly IReadOnlyList<string> All =
    [
        Admin,
        Manager,
        Technicien
    ];

    public static bool IsValid(string? role) =>
        !string.IsNullOrWhiteSpace(role) && role.Trim().Length >= 2;

    /// <summary>Comparaison tolérante (trim + casse) pour l’affichage / spécialités.</summary>
    public static bool IsTechnician(string? role) =>
        string.Equals(role?.Trim(), Technicien, StringComparison.OrdinalIgnoreCase);
}

public sealed class User
{
    [BsonId]
    [BsonRepresentation(BsonType.ObjectId)]
    public string? Id { get; set; }

    [BsonElement("email")]
    public string Email { get; set; } = string.Empty;

    [BsonElement("prenom")]
    public string Prenom { get; set; } = string.Empty;

    [BsonElement("nom")]
    public string Nom { get; set; } = string.Empty;

    [BsonElement("telephone")]
    public string Telephone { get; set; } = string.Empty;

    [BsonElement("matricule")]
    public string Matricule { get; set; } = string.Empty;

    [BsonElement("adresse")]
    public string Adresse { get; set; } = string.Empty;

    [BsonElement("ville")]
    public string Ville { get; set; } = string.Empty;

    [BsonElement("codePostal")]
    public string CodePostal { get; set; } = string.Empty;

    /// <summary>Service ou direction (texte libre).</summary>
    [BsonElement("service")]
    public string Service { get; set; } = string.Empty;

    [BsonElement("passwordHash")]
    public string PasswordHash { get; set; } = string.Empty;

    /// <summary>SHA-256 hex du jeton de réinitialisation (vide si aucune demande en cours).</summary>
    [BsonElement("passwordResetTokenHash")]
    public string PasswordResetTokenHash { get; set; } = string.Empty;

    [BsonElement("passwordResetExpiresUtc")]
    public DateTime? PasswordResetExpiresUtc { get; set; }

    /// <summary>Admin, Technicien, Manager</summary>
    [BsonElement("role")]
    public string Role { get; set; } = UserRoles.Technicien;

    /// <summary>Spécialités métier (uniquement pour le rôle Technicien).</summary>
    [BsonElement("specialties")]
    public List<string> Specialties { get; set; } = new();

    [BsonElement("createdAtUtc")]
    public DateTime CreatedAtUtc { get; set; } = DateTime.UtcNow;
}

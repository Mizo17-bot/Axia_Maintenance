using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;

namespace AxiaMaintenance.Api.DTOs;

public sealed class AdminUserResponse
{
    public string Id { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Prenom { get; set; } = string.Empty;
    public string Nom { get; set; } = string.Empty;
    public string Telephone { get; set; } = string.Empty;
    public string Matricule { get; set; } = string.Empty;
    public string Adresse { get; set; } = string.Empty;
    public string Ville { get; set; } = string.Empty;
    public string CodePostal { get; set; } = string.Empty;
    public string Service { get; set; } = string.Empty;
    public string Role { get; set; } = string.Empty;

    /// <summary>Code de spécialité pour un technicien (une seule), sinon null.</summary>
    [JsonPropertyName("specialty")]
    public string? Specialty { get; set; }

    public DateTime CreatedAtUtc { get; set; }
}

public sealed class CreateAdminUserRequest
{
    [Required, EmailAddress]
    public string Email { get; set; } = string.Empty;

    [Required, MinLength(1), MaxLength(120)]
    public string Prenom { get; set; } = string.Empty;

    [Required, MinLength(1), MaxLength(120)]
    public string Nom { get; set; } = string.Empty;

    [MaxLength(40)]
    public string? Telephone { get; set; }

    [MaxLength(40)]
    public string? Matricule { get; set; }

    [MaxLength(200)]
    public string? Adresse { get; set; }

    [MaxLength(100)]
    public string? Ville { get; set; }

    [MaxLength(20)]
    public string? CodePostal { get; set; }

    [MaxLength(120)]
    public string? Service { get; set; }

    [Required, MinLength(8)]
    public string Password { get; set; } = string.Empty;

    [Required]
    public string Role { get; set; } = string.Empty;

    /// <summary>Une seule spécialité (technicien). Alias JSON explicite.</summary>
    [JsonPropertyName("specialty")]
    public string? Specialty { get; set; }

    /// <summary>Compat : premier élément utilisé si specialty est vide.</summary>
    [JsonPropertyName("specialties")]
    public List<string>? Specialties { get; set; }
}

/// <summary>Mise à jour du mot de passe uniquement (spécialité figée à la création).</summary>
public sealed class UpdateAdminUserRequest
{
    public string? Password { get; set; }
}

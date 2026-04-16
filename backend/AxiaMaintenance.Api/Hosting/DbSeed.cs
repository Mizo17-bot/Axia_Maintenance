using AxiaMaintenance.Api.Models;
using AxiaMaintenance.Api.Services;

namespace AxiaMaintenance.Api.Hosting;

public static class DbSeed
{
    /// <summary>Coordonnées par défaut du compte administrateur seed (modifiables via Seed:Admin* dans la config).</summary>
    private static void ApplyDefaultAdminCoordinates(IConfiguration config, User target)
    {
        static string Cfg(IConfiguration c, string key, string fallback)
        {
            var v = c[$"Seed:{key}"]?.Trim();
            return string.IsNullOrEmpty(v) ? fallback : v;
        }

        target.Prenom = Cfg(config, "AdminPrenom", "Admin");
        target.Nom = Cfg(config, "AdminNom", "Système");
        target.Telephone = Cfg(config, "AdminTelephone", "+33 1 42 00 00 01");
        target.Matricule = Cfg(config, "AdminMatricule", "ADM-0001");
        target.Adresse = Cfg(config, "AdminAdresse", "12 avenue des Technologies");
        target.Ville = Cfg(config, "AdminVille", "Paris");
        target.CodePostal = Cfg(config, "AdminCodePostal", "75001");
        target.Service = Cfg(config, "AdminService", "Direction des systèmes d'information");
    }

    /// <summary>
    /// Crée l’admin seed si absent ; complète les champs vides pour l’admin correspondant à <c>Seed:AdminEmail</c>
    /// (anciens comptes sans prénom / coordonnées).
    /// </summary>
    public static async Task EnsureAdminUserAsync(IUserRepository users, IConfiguration config, ILogger logger,
        CancellationToken ct = default)
    {
        var email = config["Seed:AdminEmail"]?.Trim().ToLowerInvariant();
        var password = config["Seed:AdminPassword"];
        if (string.IsNullOrEmpty(email) || string.IsNullOrEmpty(password))
            return;

        if (!await users.EmailExistsAsync(email, ct))
        {
            var admin = new User
            {
                Email = email,
                PasswordHash = BCrypt.Net.BCrypt.HashPassword(password),
                Role = UserRoles.Admin,
                CreatedAtUtc = DateTime.UtcNow
            };
            ApplyDefaultAdminCoordinates(config, admin);

            await users.InsertAsync(admin, ct);
            logger.LogInformation("Compte administrateur initial créé pour {Email}.", email);
            return;
        }

        var existing = await users.FindByEmailAsync(email, ct);
        if (existing is null || existing.Role != UserRoles.Admin)
            return;

        var defaults = new User();
        ApplyDefaultAdminCoordinates(config, defaults);

        var changed = false;
        if (string.IsNullOrWhiteSpace(existing.Prenom))
        {
            existing.Prenom = defaults.Prenom;
            changed = true;
        }

        if (string.IsNullOrWhiteSpace(existing.Nom))
        {
            existing.Nom = defaults.Nom;
            changed = true;
        }

        if (string.IsNullOrWhiteSpace(existing.Telephone))
        {
            existing.Telephone = defaults.Telephone;
            changed = true;
        }

        if (string.IsNullOrWhiteSpace(existing.Matricule))
        {
            existing.Matricule = defaults.Matricule;
            changed = true;
        }

        if (string.IsNullOrWhiteSpace(existing.Adresse))
        {
            existing.Adresse = defaults.Adresse;
            changed = true;
        }

        if (string.IsNullOrWhiteSpace(existing.Ville))
        {
            existing.Ville = defaults.Ville;
            changed = true;
        }

        if (string.IsNullOrWhiteSpace(existing.CodePostal))
        {
            existing.CodePostal = defaults.CodePostal;
            changed = true;
        }

        if (string.IsNullOrWhiteSpace(existing.Service))
        {
            existing.Service = defaults.Service;
            changed = true;
        }

        if (!changed)
            return;

        await users.ReplaceAsync(existing, ct);
        logger.LogInformation("Coordonnées administrateur seed complétées pour {Email}.", email);
    }
}

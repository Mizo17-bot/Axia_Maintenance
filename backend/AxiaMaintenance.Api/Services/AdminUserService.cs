using AxiaMaintenance.Api.DTOs;
using AxiaMaintenance.Api.Models;

namespace AxiaMaintenance.Api.Services;

public sealed class AdminUserService : IAdminUserService
{
    private readonly IUserRepository _users;

    public AdminUserService(IUserRepository users) => _users = users;

    public async Task<IReadOnlyList<AdminUserResponse>> ListAsync(CancellationToken ct = default)
    {
        var list = await _users.ListAllAsync(ct);
        return list.Select(Map).ToList();
    }

    public async Task<AdminUserResponse?> CreateAsync(CreateAdminUserRequest request, CancellationToken ct = default)
    {
        var role = request.Role.Trim();
        if (!UserRoles.IsValid(role))
            return null;

        var email = request.Email.Trim().ToLowerInvariant();
        if (await _users.EmailExistsAsync(email, ct))
            return null;

        var prenom = request.Prenom.Trim();
        var nom = request.Nom.Trim();
        if (prenom.Length == 0 || nom.Length == 0)
            return null;

        var telephone = request.Telephone?.Trim() ?? string.Empty;
        var matricule = request.Matricule?.Trim() ?? string.Empty;
        var adresse = request.Adresse?.Trim() ?? string.Empty;
        var ville = request.Ville?.Trim() ?? string.Empty;
        var codePostal = request.CodePostal?.Trim() ?? string.Empty;
        var service = request.Service?.Trim() ?? string.Empty;

        List<string> specialties;
        if (UserRoles.IsTechnician(role))
        {
            var raw = request.Specialty;
            if (string.IsNullOrWhiteSpace(raw) && request.Specialties is { Count: > 0 })
                raw = request.Specialties[0];
            var code = NormalizeSingleSpecialtyCode(raw);
            if (code is null)
                return null;
            specialties = new List<string> { code };
        }
        else
        {
            specialties = new List<string>();
        }

        var user = new User
        {
            Email = email,
            Prenom = prenom,
            Nom = nom,
            Telephone = telephone,
            Matricule = matricule,
            Adresse = adresse,
            Ville = ville,
            CodePostal = codePostal,
            Service = service,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(request.Password),
            Role = role,
            Specialties = specialties,
            CreatedAtUtc = DateTime.UtcNow
        };

        await _users.InsertAsync(user, ct);

        var inserted = await _users.FindByEmailAsync(email, ct);
        if (inserted is not null && !string.IsNullOrEmpty(inserted.Id) && specialties.Count > 0)
            await _users.UpdateSpecialtiesAsync(inserted.Id, specialties, ct);

        var reloaded = await _users.FindByEmailAsync(email, ct);
        return reloaded is null ? null : Map(reloaded);
    }

    public async Task<(bool Ok, string? Error)> UpdateAsync(string id, UpdateAdminUserRequest request,
        CancellationToken ct = default)
    {
        var user = await _users.FindByIdAsync(id, ct);
        if (user is null)
            return (false, "Utilisateur introuvable.");

        user.Specialties ??= new List<string>();

        var hasPassword = !string.IsNullOrWhiteSpace(request.Password);
        if (!hasPassword)
            return (false, "Indiquez un nouveau mot de passe (minimum 8 caractères).");

        if (request.Password!.Length < 8)
            return (false, "Mot de passe invalide (minimum 8 caractères).");

        user.PasswordHash = BCrypt.Net.BCrypt.HashPassword(request.Password);

        if (!UserRoles.IsTechnician(user.Role))
            user.Specialties = new List<string>();

        await _users.ReplaceAsync(user, ct);
        return (true, null);
    }

    public async Task<(bool Ok, string? Error)> DeleteAsync(string id, string currentUserId,
        CancellationToken ct = default)
    {
        if (id == currentUserId)
            return (false, "Vous ne pouvez pas supprimer votre propre compte.");

        var user = await _users.FindByIdAsync(id, ct);
        if (user is null)
            return (false, "Utilisateur introuvable.");

        if (user.Role == UserRoles.Admin)
        {
            var admins = await _users.CountByRoleAsync(UserRoles.Admin, ct);
            if (admins <= 1)
                return (false, "Impossible de supprimer le dernier administrateur.");
        }

        var deleted = await _users.DeleteByIdAsync(id, ct);
        return deleted ? (true, null) : (false, "Suppression impossible.");
    }

    /// <summary>Retourne le code canonique ou null si absent / invalide.</summary>
    private static string? NormalizeSingleSpecialtyCode(string? input)
    {
        var t = input?.Trim() ?? string.Empty;
        if (t.Length == 0)
            return null;
        return TechnicianSpecialty.IsKnown(t) ? t : null;
    }

    /// <summary>Première spécialité connue en base (les anciennes listes sont ramenées à l’affichage d’une seule).</summary>
    private static string? PrimarySpecialtyForResponse(User u)
    {
        if (!UserRoles.IsTechnician(u.Role))
            return null;
        string? fallback = null;
        foreach (var x in u.Specialties ?? new List<string>())
        {
            var t = x?.Trim() ?? string.Empty;
            if (t.Length == 0)
                continue;
            if (TechnicianSpecialty.IsKnown(t))
                return t;
            fallback ??= t;
        }

        return fallback;
    }

    private static AdminUserResponse Map(User u) =>
        new()
        {
            Id = u.Id ?? string.Empty,
            Email = u.Email,
            Prenom = u.Prenom ?? string.Empty,
            Nom = u.Nom ?? string.Empty,
            Telephone = u.Telephone ?? string.Empty,
            Matricule = u.Matricule ?? string.Empty,
            Adresse = u.Adresse ?? string.Empty,
            Ville = u.Ville ?? string.Empty,
            CodePostal = u.CodePostal ?? string.Empty,
            Service = u.Service ?? string.Empty,
            Role = u.Role,
            Specialty = PrimarySpecialtyForResponse(u),
            CreatedAtUtc = u.CreatedAtUtc
        };
}

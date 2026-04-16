using AxiaMaintenance.Api.Models;
using AxiaMaintenance.Api.Options;
using Microsoft.Extensions.Options;
using MongoDB.Driver;

namespace AxiaMaintenance.Api.Services;

public sealed class AdminMetadataService : IAdminMetadataService
{
    private readonly IMongoCollection<AdminMetadataDocument> _collection;
    private const string GlobalId = "global";

    public AdminMetadataService(IOptions<MongoDbOptions> options, IMongoClient client)
    {
        var db = client.GetDatabase(options.Value.DatabaseName);
        _collection = db.GetCollection<AdminMetadataDocument>("admin_metadata");
    }

    public async Task<AdminMetadataView> GetAsync(CancellationToken ct = default)
    {
        var doc = await _collection.Find(x => x.Id == GlobalId).FirstOrDefaultAsync(ct);
        var roles = NormalizeRoles(doc?.Roles);
        var specialties = NormalizeSpecialties(doc?.Specialties);
        var permissions = AppPermissions.All.Select(x => new AdminPermissionItem(x.Code, x.Label)).ToList();
        var map = new Dictionary<string, IReadOnlyList<string>>();
        foreach (var r in roles)
            map[r.Code] = ResolveEffectivePermissionsForRole(doc, r.Code);

        return new AdminMetadataView(roles, specialties, permissions, map);
    }

    public async Task<IReadOnlyList<string>> GetEffectivePermissionsForRoleAsync(string roleCode, CancellationToken ct = default)
    {
        var doc = await _collection.Find(x => x.Id == GlobalId).FirstOrDefaultAsync(ct);
        return ResolveEffectivePermissionsForRole(doc, roleCode);
    }

    public async Task<(bool Ok, string? Error)> SetRolePermissionsAsync(string roleCode, IReadOnlyList<string> permissionCodes,
        CancellationToken ct = default)
    {
        var rc = NormalizeCode(roleCode);
        if (rc.Length < 2)
            return (false, "Code rôle invalide.");

        var doc = await GetOrCreateDocumentAsync(ct);
        var roles = NormalizeRoles(doc.Roles);
        var canonical = roles.FirstOrDefault(x => string.Equals(x.Code, rc, StringComparison.OrdinalIgnoreCase));
        if (canonical is null)
            return (false, "Rôle introuvable.");

        var known = permissionCodes
            .Select(NormalizeCode)
            .Where(AppPermissions.IsKnown)
            .Distinct(StringComparer.Ordinal)
            .ToList();

        doc.RolePermissions ??= new Dictionary<string, List<string>>();
        RemoveRolePermissionEntry(doc.RolePermissions, canonical.Code);
        doc.RolePermissions[canonical.Code] = known;
        await SaveAsync(doc, ct);
        return (true, null);
    }

    public async Task<(bool Ok, string? Error)> UpsertRoleAsync(string code, string? label, CancellationToken ct = default)
    {
        var normalizedCode = NormalizeCode(code);
        if (normalizedCode.Length < 2)
            return (false, "Code rôle invalide (minimum 2 caractères).");

        var normalizedLabel = NormalizeLabel(label, normalizedCode);
        var doc = await GetOrCreateDocumentAsync(ct);
        var list = doc.Roles ?? new List<AdminRoleMetadata>();
        var existing = list.FirstOrDefault(x => string.Equals(x.Code, normalizedCode, StringComparison.OrdinalIgnoreCase));
        if (existing is null)
            list.Add(new AdminRoleMetadata { Code = normalizedCode, Label = normalizedLabel });
        else
            existing.Label = normalizedLabel;

        doc.Roles = NormalizeRoles(list).Select(x => new AdminRoleMetadata { Code = x.Code, Label = x.Label }).ToList();
        await SaveAsync(doc, ct);
        return (true, null);
    }

    public async Task<(bool Ok, string? Error)> DeleteRoleAsync(string code, CancellationToken ct = default)
    {
        var normalizedCode = NormalizeCode(code);
        if (normalizedCode.Length == 0)
            return (false, "Code rôle manquant.");

        var doc = await GetOrCreateDocumentAsync(ct);
        var list = NormalizeRoles(doc.Roles);
        var victim = list.FirstOrDefault(x => string.Equals(x.Code, normalizedCode, StringComparison.OrdinalIgnoreCase));
        if (victim is null)
            return (false, "Rôle introuvable.");

        var next = list.Where(x => !string.Equals(x.Code, normalizedCode, StringComparison.OrdinalIgnoreCase)).ToList();
        if (next.Count == 0)
            return (false, "Au moins un rôle doit rester disponible.");

        doc.Roles = next.Select(x => new AdminRoleMetadata { Code = x.Code, Label = x.Label }).ToList();
        if (doc.RolePermissions is not null)
            RemoveRolePermissionEntry(doc.RolePermissions, victim.Code);

        await SaveAsync(doc, ct);
        return (true, null);
    }

    public async Task<(bool Ok, string? Error)> UpsertSpecialtyAsync(string code, string? label, CancellationToken ct = default)
    {
        var normalizedCode = NormalizeCode(code);
        if (normalizedCode.Length < 2)
            return (false, "Code spécialité invalide (minimum 2 caractères).");

        var normalizedLabel = NormalizeLabel(label, normalizedCode);
        var doc = await GetOrCreateDocumentAsync(ct);
        var list = doc.Specialties ?? new List<AdminSpecialtyMetadata>();
        var existing = list.FirstOrDefault(x => string.Equals(x.Code, normalizedCode, StringComparison.OrdinalIgnoreCase));
        if (existing is null)
            list.Add(new AdminSpecialtyMetadata { Code = normalizedCode, Label = normalizedLabel });
        else
            existing.Label = normalizedLabel;

        doc.Specialties = NormalizeSpecialties(list).Select(x => new AdminSpecialtyMetadata { Code = x.Code, Label = x.Label }).ToList();
        await SaveAsync(doc, ct);
        return (true, null);
    }

    public async Task<(bool Ok, string? Error)> DeleteSpecialtyAsync(string code, CancellationToken ct = default)
    {
        var normalizedCode = NormalizeCode(code);
        if (normalizedCode.Length == 0)
            return (false, "Code spécialité manquant.");

        var doc = await GetOrCreateDocumentAsync(ct);
        var list = NormalizeSpecialties(doc.Specialties);
        var next = list.Where(x => !string.Equals(x.Code, normalizedCode, StringComparison.OrdinalIgnoreCase)).ToList();
        if (next.Count == list.Count)
            return (false, "Spécialité introuvable.");
        if (next.Count == 0)
            return (false, "Au moins une spécialité doit rester disponible.");

        doc.Specialties = next.Select(x => new AdminSpecialtyMetadata { Code = x.Code, Label = x.Label }).ToList();
        await SaveAsync(doc, ct);
        return (true, null);
    }

    private async Task<AdminMetadataDocument> GetOrCreateDocumentAsync(CancellationToken ct)
    {
        var doc = await _collection.Find(x => x.Id == GlobalId).FirstOrDefaultAsync(ct);
        if (doc is not null)
        {
            doc.RolePermissions ??= new Dictionary<string, List<string>>();
            return doc;
        }

        return new AdminMetadataDocument
        {
            Id = GlobalId,
            Roles = NormalizeRoles(null).Select(x => new AdminRoleMetadata { Code = x.Code, Label = x.Label }).ToList(),
            Specialties = NormalizeSpecialties(null).Select(x => new AdminSpecialtyMetadata { Code = x.Code, Label = x.Label }).ToList(),
            RolePermissions = new Dictionary<string, List<string>>()
        };
    }

    private async Task SaveAsync(AdminMetadataDocument doc, CancellationToken ct)
    {
        doc.RolePermissions ??= new Dictionary<string, List<string>>();
        await _collection.ReplaceOneAsync(
            x => x.Id == GlobalId,
            doc,
            new ReplaceOptions { IsUpsert = true },
            ct
        );
    }

    private static IReadOnlyList<string> ResolveEffectivePermissionsForRole(AdminMetadataDocument? doc, string roleCode)
    {
        var rc = NormalizeCode(roleCode);
        if (rc.Length == 0)
            return Array.Empty<string>();

        var all = AppPermissions.All.Select(x => x.Code).ToList();
        if (doc?.RolePermissions is null || doc.RolePermissions.Count == 0)
            return all;

        var entry = doc.RolePermissions.FirstOrDefault(kvp => kvp.Key.Equals(rc, StringComparison.OrdinalIgnoreCase));
        if (string.IsNullOrEmpty(entry.Key))
            return all;

        return entry.Value
            .Select(NormalizeCode)
            .Where(AppPermissions.IsKnown)
            .Distinct(StringComparer.Ordinal)
            .ToList();
    }

    private static void RemoveRolePermissionEntry(Dictionary<string, List<string>> dict, string roleCode)
    {
        var key = dict.Keys.FirstOrDefault(k => k.Equals(roleCode, StringComparison.OrdinalIgnoreCase));
        if (key is not null)
            dict.Remove(key);
    }

    private static IReadOnlyList<AdminRoleItem> NormalizeRoles(IEnumerable<AdminRoleMetadata>? source)
    {
        var input = source?.ToList() ?? new List<AdminRoleMetadata>();
        if (input.Count == 0)
        {
            return UserRoles.All
                .Select(x => new AdminRoleItem(x, x))
                .ToList();
        }

        var seen = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
        var result = new List<AdminRoleItem>();
        foreach (var item in input)
        {
            var code = NormalizeCode(item?.Code);
            if (code.Length == 0 || !seen.Add(code))
                continue;
            var label = NormalizeLabel(item?.Label, code);
            result.Add(new AdminRoleItem(code, label));
        }

        return result.Count > 0 ? result : UserRoles.All.Select(x => new AdminRoleItem(x, x)).ToList();
    }

    private static IReadOnlyList<AdminSpecialtyItem> NormalizeSpecialties(IEnumerable<AdminSpecialtyMetadata>? source)
    {
        var input = source?.ToList() ?? new List<AdminSpecialtyMetadata>();
        if (input.Count == 0)
        {
            return TechnicianSpecialty.All
                .Select(x => new AdminSpecialtyItem(x, TechnicianSpecialty.LabelFor(x)))
                .ToList();
        }

        var seen = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
        var result = new List<AdminSpecialtyItem>();
        foreach (var item in input)
        {
            var code = NormalizeCode(item?.Code);
            if (code.Length == 0 || !seen.Add(code))
                continue;
            var fallback = TechnicianSpecialty.LabelFor(code);
            var label = NormalizeLabel(item?.Label, fallback);
            result.Add(new AdminSpecialtyItem(code, label));
        }

        return result.Count > 0
            ? result
            : TechnicianSpecialty.All.Select(x => new AdminSpecialtyItem(x, TechnicianSpecialty.LabelFor(x))).ToList();
    }

    private static string NormalizeCode(string? value) =>
        (value ?? string.Empty).Trim();

    private static string NormalizeLabel(string? value, string fallback)
    {
        var t = (value ?? string.Empty).Trim();
        return t.Length == 0 ? fallback : t;
    }
}

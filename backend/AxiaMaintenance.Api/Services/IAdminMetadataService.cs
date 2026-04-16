namespace AxiaMaintenance.Api.Services;

public sealed record AdminRoleItem(string Code, string Label);
public sealed record AdminSpecialtyItem(string Code, string Label);
public sealed record AdminPermissionItem(string Code, string Label);
public sealed record AdminMetadataView(
    IReadOnlyList<AdminRoleItem> Roles,
    IReadOnlyList<AdminSpecialtyItem> Specialties,
    IReadOnlyList<AdminPermissionItem> Permissions,
    IReadOnlyDictionary<string, IReadOnlyList<string>> RolePermissions
);

public interface IAdminMetadataService
{
    Task<AdminMetadataView> GetAsync(CancellationToken ct = default);
    Task<IReadOnlyList<string>> GetEffectivePermissionsForRoleAsync(string roleCode, CancellationToken ct = default);
    Task<(bool Ok, string? Error)> UpsertRoleAsync(string code, string? label, CancellationToken ct = default);
    Task<(bool Ok, string? Error)> DeleteRoleAsync(string code, CancellationToken ct = default);
    Task<(bool Ok, string? Error)> UpsertSpecialtyAsync(string code, string? label, CancellationToken ct = default);
    Task<(bool Ok, string? Error)> DeleteSpecialtyAsync(string code, CancellationToken ct = default);
    Task<(bool Ok, string? Error)> SetRolePermissionsAsync(string roleCode, IReadOnlyList<string> permissionCodes, CancellationToken ct = default);
}

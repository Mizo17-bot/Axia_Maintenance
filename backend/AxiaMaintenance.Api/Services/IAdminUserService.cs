using AxiaMaintenance.Api.DTOs;

namespace AxiaMaintenance.Api.Services;

public interface IAdminUserService
{
    Task<IReadOnlyList<AdminUserResponse>> ListAsync(CancellationToken ct = default);
    Task<AdminUserResponse?> CreateAsync(CreateAdminUserRequest request, CancellationToken ct = default);
    Task<(bool Ok, string? Error)> UpdateAsync(string id, UpdateAdminUserRequest request,
        CancellationToken ct = default);
    Task<(bool Ok, string? Error)> DeleteAsync(string id, string currentUserId, CancellationToken ct = default);
}

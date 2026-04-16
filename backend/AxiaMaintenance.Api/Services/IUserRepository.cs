using AxiaMaintenance.Api.Models;

namespace AxiaMaintenance.Api.Services;

public interface IUserRepository
{
    Task<User?> FindByEmailAsync(string email, CancellationToken ct = default);
    Task<User?> FindByPasswordResetTokenHashAsync(string tokenHash, CancellationToken ct = default);
    Task<User?> FindByIdAsync(string id, CancellationToken ct = default);
    Task InsertAsync(User user, CancellationToken ct = default);
    /// <summary>Force l’écriture du tableau <c>specialties</c> (contournement si l’insert ne le persiste pas).</summary>
    Task UpdateSpecialtiesAsync(string userId, List<string> specialties, CancellationToken ct = default);
    Task<bool> EmailExistsAsync(string email, CancellationToken ct = default);
    Task<IReadOnlyList<User>> ListAllAsync(CancellationToken ct = default);
    Task ReplaceAsync(User user, CancellationToken ct = default);
    Task<bool> DeleteByIdAsync(string id, CancellationToken ct = default);
    Task<long> CountByRoleAsync(string role, CancellationToken ct = default);
}

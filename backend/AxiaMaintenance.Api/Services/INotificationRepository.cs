using AxiaMaintenance.Api.Models;

namespace AxiaMaintenance.Api.Services;

public interface INotificationRepository
{
    Task<IReadOnlyList<UserNotification>> ListForUserAsync(string userId, CancellationToken ct = default);
    Task InsertAsync(UserNotification notification, CancellationToken ct = default);
    Task<long> CountAsync(CancellationToken ct = default);
}

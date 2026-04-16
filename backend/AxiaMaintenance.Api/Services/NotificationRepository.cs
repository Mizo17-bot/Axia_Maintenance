using AxiaMaintenance.Api.Models;
using AxiaMaintenance.Api.Options;
using Microsoft.Extensions.Options;
using MongoDB.Driver;

namespace AxiaMaintenance.Api.Services;

public sealed class NotificationRepository : INotificationRepository
{
    private readonly IMongoCollection<UserNotification> _col;

    public NotificationRepository(IOptions<MongoDbOptions> options, IMongoClient client)
    {
        var db = client.GetDatabase(options.Value.DatabaseName);
        _col = db.GetCollection<UserNotification>("notifications");
    }

    public async Task<IReadOnlyList<UserNotification>> ListForUserAsync(string userId,
        CancellationToken ct = default) =>
        await _col
            .Find(n => n.TargetUserId == null || n.TargetUserId == userId)
            .SortByDescending(n => n.CreatedAtUtc)
            .Limit(50)
            .ToListAsync(ct);

    public Task InsertAsync(UserNotification notification, CancellationToken ct = default) =>
        _col.InsertOneAsync(notification, cancellationToken: ct);

    public Task<long> CountAsync(CancellationToken ct = default) =>
        _col.CountDocumentsAsync(FilterDefinition<UserNotification>.Empty, cancellationToken: ct);
}

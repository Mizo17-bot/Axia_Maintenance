using AxiaMaintenance.Api.Models;
using AxiaMaintenance.Api.Options;
using Microsoft.Extensions.Options;
using MongoDB.Driver;

namespace AxiaMaintenance.Api.Services;

public sealed class UserRepository : IUserRepository
{
    private readonly IMongoCollection<User> _users;

    public UserRepository(IOptions<MongoDbOptions> options, IMongoClient client)
    {
        var db = client.GetDatabase(options.Value.DatabaseName);
        _users = db.GetCollection<User>("users");
    }

    public async Task<User?> FindByEmailAsync(string email, CancellationToken ct = default) =>
        await _users.Find(u => u.Email == email.ToLowerInvariant()).FirstOrDefaultAsync(ct);

    public async Task<User?> FindByPasswordResetTokenHashAsync(string tokenHash, CancellationToken ct = default) =>
        await _users
            .Find(u =>
                u.PasswordResetTokenHash == tokenHash &&
                u.PasswordResetExpiresUtc != null &&
                u.PasswordResetExpiresUtc > DateTime.UtcNow)
            .FirstOrDefaultAsync(ct);

    public async Task<User?> FindByIdAsync(string id, CancellationToken ct = default) =>
        await _users.Find(u => u.Id == id).FirstOrDefaultAsync(ct);

    public Task InsertAsync(User user, CancellationToken ct = default) =>
        _users.InsertOneAsync(user, cancellationToken: ct);

    public Task UpdateSpecialtiesAsync(string userId, List<string> specialties, CancellationToken ct = default)
    {
        var filter = Builders<User>.Filter.Eq(u => u.Id, userId);
        var update = Builders<User>.Update.Set(u => u.Specialties, specialties);
        return _users.UpdateOneAsync(filter, update, cancellationToken: ct);
    }

    public async Task<bool> EmailExistsAsync(string email, CancellationToken ct = default)
    {
        var count = await _users.CountDocumentsAsync(
            u => u.Email == email.ToLowerInvariant(),
            cancellationToken: ct);
        return count > 0;
    }

    public async Task<IReadOnlyList<User>> ListAllAsync(CancellationToken ct = default) =>
        await _users.Find(_ => true).SortBy(u => u.Email).ToListAsync(ct);

    public Task ReplaceAsync(User user, CancellationToken ct = default) =>
        _users.ReplaceOneAsync(u => u.Id == user.Id, user, cancellationToken: ct);

    public async Task<bool> DeleteByIdAsync(string id, CancellationToken ct = default)
    {
        var r = await _users.DeleteOneAsync(u => u.Id == id, ct);
        return r.DeletedCount > 0;
    }

    public Task<long> CountByRoleAsync(string role, CancellationToken ct = default) =>
        _users.CountDocumentsAsync(u => u.Role == role, cancellationToken: ct);
}

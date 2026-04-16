using AxiaMaintenance.Api.Models;

namespace AxiaMaintenance.Api.Services;

public interface IJwtTokenService
{
    Task<string> CreateAccessTokenAsync(User user, bool rememberMe, CancellationToken ct = default);
    int GetExpiresInSeconds(bool rememberMe);
}

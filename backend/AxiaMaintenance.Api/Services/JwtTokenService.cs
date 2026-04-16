using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using System.Text.Json;
using AxiaMaintenance.Api.Models;
using AxiaMaintenance.Api.Options;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.Tokens;

namespace AxiaMaintenance.Api.Services;

public sealed class JwtTokenService : IJwtTokenService
{
    private readonly JwtOptions _options;
    private readonly SigningCredentials _credentials;
    private readonly IAdminMetadataService _adminMetadata;

    public JwtTokenService(IOptions<JwtOptions> options, IAdminMetadataService adminMetadata)
    {
        _options = options.Value;
        _adminMetadata = adminMetadata;
        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_options.SigningKey));
        _credentials = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);
    }

    public int GetExpiresInSeconds(bool rememberMe) =>
        rememberMe
            ? _options.AccessTokenRememberMeDays * 24 * 60 * 60
            : _options.AccessTokenMinutes * 60;

    public async Task<string> CreateAccessTokenAsync(User user, bool rememberMe, CancellationToken ct = default)
    {
        if (string.IsNullOrEmpty(user.Id))
            throw new InvalidOperationException("User.Id is required for token issuance.");

        var specs = UserRoles.IsTechnician(user.Role)
            ? TechnicianSpecialty.ToSingleEntryList(user.Specialties)
            : new List<string>();
        var specialtiesJson = JsonSerializer.Serialize(specs);

        var permissionCodes = await _adminMetadata.GetEffectivePermissionsForRoleAsync(user.Role ?? "", ct);
        var permissionsJson = JsonSerializer.Serialize(permissionCodes);

        var claims = new List<Claim>
        {
            new(JwtRegisteredClaimNames.Sub, user.Id),
            new(JwtRegisteredClaimNames.Email, user.Email ?? ""),
            new("role", user.Role ?? ""),
            new(ClaimTypes.Role, user.Role ?? ""),
            new("specialties", specialtiesJson),
            new("permissions", permissionsJson)
        };

        var expires = rememberMe
            ? DateTime.UtcNow.AddDays(_options.AccessTokenRememberMeDays)
            : DateTime.UtcNow.AddMinutes(_options.AccessTokenMinutes);

        var token = new JwtSecurityToken(
            issuer: _options.Issuer,
            audience: _options.Audience,
            claims: claims,
            expires: expires,
            signingCredentials: _credentials);

        return new JwtSecurityTokenHandler().WriteToken(token);
    }
}

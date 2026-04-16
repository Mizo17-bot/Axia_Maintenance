using System.Security.Cryptography;
using System.Text;
using AxiaMaintenance.Api.DTOs;
using AxiaMaintenance.Api.Models;
using AxiaMaintenance.Api.Options;
using Microsoft.AspNetCore.WebUtilities;
using Microsoft.Extensions.Options;

namespace AxiaMaintenance.Api.Services;

public sealed class AuthService : IAuthService
{
    private readonly IUserRepository _users;
    private readonly IJwtTokenService _jwt;
    private readonly PasswordResetOptions _passwordReset;

    public AuthService(
        IUserRepository users,
        IJwtTokenService jwt,
        IOptions<PasswordResetOptions> passwordReset)
    {
        _users = users;
        _jwt = jwt;
        _passwordReset = passwordReset.Value;
    }

    public async Task<AuthResponse?> LoginAsync(LoginRequest request, CancellationToken ct = default)
    {
        var user = await _users.FindByEmailAsync(request.Email, ct);
        if (user is null)
            return null;

        if (!BCrypt.Net.BCrypt.Verify(request.Password, user.PasswordHash))
            return null;

        return await BuildResponseAsync(user, request.RememberMe, ct);
    }

    public async Task<AuthResponse?> RegisterAsync(RegisterRequest request, CancellationToken ct = default)
    {
        var email = request.Email.ToLowerInvariant();
        if (await _users.EmailExistsAsync(email, ct))
            return null;

        var user = new User
        {
            Email = email,
            Prenom = string.Empty,
            Nom = string.Empty,
            Telephone = string.Empty,
            Matricule = string.Empty,
            Adresse = string.Empty,
            Ville = string.Empty,
            CodePostal = string.Empty,
            Service = string.Empty,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(request.Password),
            Role = UserRoles.Technicien,
            CreatedAtUtc = DateTime.UtcNow
        };

        await _users.InsertAsync(user, ct);
        return await BuildResponseAsync(user, rememberMe: false, ct);
    }

    public async Task<ForgotPasswordResponse> ForgotPasswordAsync(ForgotPasswordRequest request, CancellationToken ct = default)
    {
        const string genericMessage =
            "Si un compte est associé à cet email, vous pourrez définir un nouveau mot de passe via le lien qui vous a été envoyé.";

        var email = request.Email.Trim().ToLowerInvariant();
        var user = await _users.FindByEmailAsync(email, ct);
        if (user is null)
        {
            return new ForgotPasswordResponse { Message = genericMessage };
        }

        var tokenBytes = RandomNumberGenerator.GetBytes(32);
        var token = WebEncoders.Base64UrlEncode(tokenBytes);
        user.PasswordResetTokenHash = Sha256Hex(token);
        user.PasswordResetExpiresUtc = DateTime.UtcNow.AddMinutes(
            Math.Clamp(_passwordReset.TokenLifetimeMinutes, 5, 7 * 24 * 60));
        await _users.ReplaceAsync(user, ct);

        string? resetUrl = null;
        if (_passwordReset.ExposeResetLinkInResponse)
        {
            var baseUrl = _passwordReset.FrontendBaseUrl.TrimEnd('/');
            resetUrl = $"{baseUrl}/reset-password?token={Uri.EscapeDataString(token)}";
        }

        return new ForgotPasswordResponse
        {
            Message = genericMessage,
            ResetUrl = resetUrl
        };
    }

    public async Task<bool> ResetPasswordAsync(ResetPasswordRequest request, CancellationToken ct = default)
    {
        var token = request.Token?.Trim() ?? string.Empty;
        if (token.Length == 0)
            return false;

        var hash = Sha256Hex(token);
        var user = await _users.FindByPasswordResetTokenHashAsync(hash, ct);
        if (user is null)
            return false;

        user.PasswordHash = BCrypt.Net.BCrypt.HashPassword(request.NewPassword);
        user.PasswordResetTokenHash = string.Empty;
        user.PasswordResetExpiresUtc = null;
        await _users.ReplaceAsync(user, ct);
        return true;
    }

    private static string Sha256Hex(string value)
    {
        var bytes = SHA256.HashData(Encoding.UTF8.GetBytes(value));
        return Convert.ToHexString(bytes);
    }

    private async Task<AuthResponse> BuildResponseAsync(User user, bool rememberMe, CancellationToken ct) =>
        new()
        {
            AccessToken = await _jwt.CreateAccessTokenAsync(user, rememberMe, ct),
            ExpiresInSeconds = _jwt.GetExpiresInSeconds(rememberMe),
            User = new UserDto
            {
                Id = user.Id ?? string.Empty,
                Email = user.Email,
                Role = user.Role,
                Specialties = UserRoles.IsTechnician(user.Role)
                    ? TechnicianSpecialty.ToSingleEntryList(user.Specialties)
                    : new List<string>()
            }
        };
}

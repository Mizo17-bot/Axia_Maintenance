using System.Security.Claims;
using System.Text.Json;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace AxiaMaintenance.Api.Controllers;

[ApiController]
[Authorize]
[Route("api/[controller]")]
public sealed class MeController : ControllerBase
{
    [HttpGet]
    public IActionResult GetProfile()
    {
        var id = User.FindFirstValue(ClaimTypes.NameIdentifier)
                 ?? User.FindFirstValue(System.IdentityModel.Tokens.Jwt.JwtRegisteredClaimNames.Sub);
        var email = User.FindFirstValue(ClaimTypes.Email)
                    ?? User.FindFirstValue(System.IdentityModel.Tokens.Jwt.JwtRegisteredClaimNames.Email);
        var role = User.FindFirstValue("role") ?? User.FindFirstValue(ClaimTypes.Role);

        var specialtiesJson = User.FindFirstValue("specialties");
        List<string> specialties = new();
        if (!string.IsNullOrEmpty(specialtiesJson))
        {
            try
            {
                var parsed = JsonSerializer.Deserialize<List<string>>(specialtiesJson);
                if (parsed is not null)
                    specialties = parsed;
            }
            catch (JsonException)
            {
                /* ignore */
            }
        }

        return Ok(new { id, email, role, specialties });
    }
}

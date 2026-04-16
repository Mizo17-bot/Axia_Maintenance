using System.Security.Claims;
using AxiaMaintenance.Api.DTOs;
using AxiaMaintenance.Api.Models;
using AxiaMaintenance.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace AxiaMaintenance.Api.Controllers;

[ApiController]
[Authorize]
[Route("api/[controller]")]
public sealed class NotificationsController : ControllerBase
{
    private readonly INotificationRepository _notifications;

    public NotificationsController(INotificationRepository notifications) => _notifications = notifications;

    private string CurrentUserId =>
        User.FindFirstValue(ClaimTypes.NameIdentifier)
        ?? User.FindFirstValue(System.IdentityModel.Tokens.Jwt.JwtRegisteredClaimNames.Sub)
        ?? string.Empty;

    [HttpGet]
    [ProducesResponseType(typeof(IReadOnlyList<NotificationResponse>), StatusCodes.Status200OK)]
    public async Task<IActionResult> List(CancellationToken ct)
    {
        var userId = CurrentUserId;
        if (string.IsNullOrEmpty(userId))
            return Unauthorized();

        var list = await _notifications.ListForUserAsync(userId, ct);
        var dto = list.Select(n => new NotificationResponse
        {
            Id = n.Id ?? string.Empty,
            Title = n.Title,
            Message = n.Message,
            CreatedAtUtc = n.CreatedAtUtc
        }).ToList();

        return Ok(dto);
    }
}

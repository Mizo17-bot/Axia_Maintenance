using AxiaMaintenance.Api.Models;
using AxiaMaintenance.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace AxiaMaintenance.Api.Controllers;

[ApiController]
[Authorize(Roles = "Admin")]
[Route("api/admin/metadata")]
public sealed class AdminMetadataController : ControllerBase
{
    private readonly IAdminMetadataService _metadata;

    public AdminMetadataController(IAdminMetadataService metadata) => _metadata = metadata;

    public sealed class UpsertItemRequest
    {
        public string Code { get; set; } = string.Empty;
        public string? Label { get; set; }
    }

    public sealed class SetRolePermissionsRequest
    {
        public List<string> PermissionCodes { get; set; } = new();
    }

    [HttpGet]
    [ProducesResponseType(StatusCodes.Status200OK)]
    public async Task<IActionResult> Get(CancellationToken ct)
    {
        var data = await _metadata.GetAsync(ct);
        var roles = data.Roles.Select(x => new { code = x.Code, label = x.Label }).ToList();
        var specialties = data.Specialties.Select(x => new { code = x.Code, label = x.Label }).ToList();
        var permissions = data.Permissions.Select(x => new { code = x.Code, label = x.Label }).ToList();
        var rolePermissions = data.RolePermissions.ToDictionary(
            kvp => kvp.Key,
            kvp => kvp.Value.ToList());
        var permissionCategories = AppPermissions.Categories.Select(c => new
        {
            code = c.Code,
            label = c.Label,
            permissionCodes = c.PermissionCodes.ToList()
        }).ToList();

        return Ok(new
        {
            roles,
            specialties,
            permissions,
            permissionCategories,
            rolePermissions
        });
    }

    [HttpPost("roles")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> UpsertRole([FromBody] UpsertItemRequest request, CancellationToken ct)
    {
        var (ok, error) = await _metadata.UpsertRoleAsync(request.Code, request.Label, ct);
        if (!ok) return BadRequest(new { message = error });
        return NoContent();
    }

    [HttpDelete("roles/{code}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> DeleteRole(string code, CancellationToken ct)
    {
        var (ok, error) = await _metadata.DeleteRoleAsync(code, ct);
        if (!ok) return BadRequest(new { message = error });
        return NoContent();
    }

    [HttpPost("roles/{code}/permissions")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> SetRolePermissions(string code, [FromBody] SetRolePermissionsRequest request,
        CancellationToken ct)
    {
        var (ok, error) = await _metadata.SetRolePermissionsAsync(code, request.PermissionCodes, ct);
        if (!ok) return BadRequest(new { message = error });
        return NoContent();
    }

    [HttpPost("specialties")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> UpsertSpecialty([FromBody] UpsertItemRequest request, CancellationToken ct)
    {
        var (ok, error) = await _metadata.UpsertSpecialtyAsync(request.Code, request.Label, ct);
        if (!ok) return BadRequest(new { message = error });
        return NoContent();
    }

    [HttpDelete("specialties/{code}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> DeleteSpecialty(string code, CancellationToken ct)
    {
        var (ok, error) = await _metadata.DeleteSpecialtyAsync(code, ct);
        if (!ok) return BadRequest(new { message = error });
        return NoContent();
    }
}

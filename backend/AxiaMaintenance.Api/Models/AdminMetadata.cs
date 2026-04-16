using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;

namespace AxiaMaintenance.Api.Models;

public sealed class AdminRoleMetadata
{
    public string Code { get; set; } = string.Empty;
    public string Label { get; set; } = string.Empty;
}

public sealed class AdminSpecialtyMetadata
{
    public string Code { get; set; } = string.Empty;
    public string Label { get; set; } = string.Empty;
}

public sealed class AdminMetadataDocument
{
    [BsonId]
    [BsonRepresentation(BsonType.String)]
    public string Id { get; set; } = "global";

    [BsonElement("roles")]
    public List<AdminRoleMetadata> Roles { get; set; } = new();

    [BsonElement("specialties")]
    public List<AdminSpecialtyMetadata> Specialties { get; set; } = new();

    /// <summary>Clé = code rôle (casse préservée à l’enregistrement), valeur = codes permission.</summary>
    [BsonElement("rolePermissions")]
    public Dictionary<string, List<string>> RolePermissions { get; set; } = new();
}

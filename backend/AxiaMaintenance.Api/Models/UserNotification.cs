using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;

namespace AxiaMaintenance.Api.Models;

/// <summary>Notification affichée dans le tableau de bord. TargetUserId null = tous les utilisateurs.</summary>
public sealed class UserNotification
{
    [BsonId]
    [BsonRepresentation(BsonType.ObjectId)]
    public string? Id { get; set; }

    [BsonElement("title")]
    public string Title { get; set; } = string.Empty;

    [BsonElement("message")]
    public string Message { get; set; } = string.Empty;

    [BsonElement("createdAtUtc")]
    public DateTime CreatedAtUtc { get; set; } = DateTime.UtcNow;

    /// <summary>Si renseigné, visible uniquement par cet utilisateur ; sinon diffusion à tous.</summary>
    [BsonElement("targetUserId")]
    public string? TargetUserId { get; set; }
}

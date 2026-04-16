using AxiaMaintenance.Api.Models;
using AxiaMaintenance.Api.Services;

namespace AxiaMaintenance.Api.Hosting;

public static class NotificationSeed
{
    public static async Task EnsureSampleNotificationsAsync(
        INotificationRepository notifications,
        ILogger logger,
        CancellationToken ct = default)
    {
        if (await notifications.CountAsync(ct) > 0)
            return;

        var samples = new[]
        {
            new UserNotification
            {
                Title = "Bienvenue sur Axia Maintenance",
                Message =
                    "Votre espace est prêt. Consultez les interventions, les statistiques ou l’administration selon votre rôle.",
                CreatedAtUtc = DateTime.UtcNow,
                TargetUserId = null
            },
            new UserNotification
            {
                Title = "Rappel sécurité",
                Message =
                    "Ne partagez jamais votre mot de passe. Les comptes sont gérés par votre administrateur.",
                CreatedAtUtc = DateTime.UtcNow.AddMinutes(-1),
                TargetUserId = null
            },
            new UserNotification
            {
                Title = "Astuce",
                Message =
                    "Les notifications importantes apparaîtront ici et dans l’icône cloche du menu.",
                CreatedAtUtc = DateTime.UtcNow.AddMinutes(-2),
                TargetUserId = null
            }
        };

        foreach (var n in samples)
            await notifications.InsertAsync(n, ct);

        logger.LogInformation("{Count} notifications d’exemple créées.", samples.Length);
    }
}

namespace AxiaMaintenance.Api.Options;

public sealed class MongoDbOptions
{
    public const string SectionName = "MongoDb";

    public string DatabaseName { get; set; } = "AxiaMaintenance";
}

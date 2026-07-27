using namespace System.Net

param($req, $documents, $TriggerMetadata)

Write-Host "PowerShell HTTP trigger function processed a request."

$id = $req.Query.id
$url = $req.Query.url
if (-not $url) { $url = $req.Body.url }
if (-not $id) { $id = $req.Body.id }

if (-not $url) {
    Push-OutputBinding -Name res -Value ([HttpResponseContext]@{
            StatusCode = [HttpStatusCode]::BadRequest
            Body       = "Veuillez fournir au moins le paramètre 'url'."
        })
    return
}

# Génèrer un ID automatiquement si non fourni et gestion des conflicts (id existant)
if ($id) {
    $conflict = $documents | Where-Object { $_.id -eq $id }
    if ($conflict) {
        Push-OutputBinding -Name res -Value ([HttpResponseContext]@{
                StatusCode = [HttpStatusCode]::Conflict
                Body       = "Un document avec l'id '${id}' existe déjà. Utilisez un autre id ou laissez-le vide pour générer un id automatique."
            })
        return
    }
}
else {
    $id = [guid]::NewGuid().ToString()
}

$newDocument = @{
    id  = $id
    url = $url 
}

# Écrire le nouveau document via l'output binding
Push-OutputBinding -Name newDocument -Value $newDocument

$allDocuments = @($documents) + $newDocument

Push-OutputBinding -Name res -Value ([HttpResponseContext]@{
        StatusCode = [HttpStatusCode]::Created
        Body       = ($allDocuments | ConvertTo-Json)
    })
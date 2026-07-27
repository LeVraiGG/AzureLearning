using namespace System.Net

param($req, $documents, $TriggerMetadata)

Write-Host "PowerShell HTTP trigger function processed a request."

$searchText = $req.Query.text
if (-not $searchText) {
    $searchText = $req.Body.text
}

if (-not $searchText) {
    Push-OutputBinding -Name res -Value ([HttpResponseContext]@{
            StatusCode = [HttpStatusCode]::BadRequest
            Body       = "Veuillez fournir un paramètre 'text'."
        })
    return
}

$found = $documents | Where-Object { $_.id -eq $searchText -or $_.url -eq $searchText }

if (-not $found) {
    Push-OutputBinding -Name res -Value ([HttpResponseContext]@{
            StatusCode = [HttpStatusCode]::NotFound
            Body       = "Aucun élément ne contient le texte indiqué en paramètre."
        })
    return
}

Push-OutputBinding -Name res -Value ([HttpResponseContext]@{
        StatusCode = [HttpStatusCode]::OK
        Body       = ($found | ConvertTo-Json)
    })
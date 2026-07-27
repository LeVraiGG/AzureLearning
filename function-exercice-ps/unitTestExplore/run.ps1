using namespace System.Net

param($req, $TriggerMetadata)
. "$PSScriptRoot\logic.ps1"

$name = $req.Query.Name
$body = Get-GreetingResponse -Name $name

Push-OutputBinding -Name res -Value ([HttpResponseContext]@{
        StatusCode = [HttpStatusCode]::OK
        Body       = $body
    })
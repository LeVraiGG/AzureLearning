using namespace System.Net

param($req, $TriggerMetadata)

$eventType = $req.Headers['x-github-event']
$signature = $req.Headers['x-hub-signature-256']
$rawBody = $req.Body | ConvertTo-Json -Depth 10 -Compress

Write-Host "Événement GitHub reçu : $eventType"

# Vérification de signature
$secret = $env:GITHUB_WEBHOOK_SECRET
if ($secret) {
    $hmac = New-Object System.Security.Cryptography.HMACSHA256
    $hmac.Key = [Text.Encoding]::UTF8.GetBytes($secret)
    $hash = $hmac.ComputeHash([Text.Encoding]::UTF8.GetBytes($rawBody))
    $computedSignature = "sha256=" + ([BitConverter]::ToString($hash) -replace '-',
        '').ToLower()

    if ($computedSignature -ne $signature) {
        Push-OutputBinding -Name res -Value ([HttpResponseContext]@{
                StatusCode = [HttpStatusCode]::Unauthorized
                Body       = "Signature invalide"
            })

        return
    }
}

switch ($eventType) {
    "push" {
        Write-Host "Push sur la branche : $($req.Body.ref)"
        Write-Host "Par : $($req.Body.pusher.name)"
    }
    "pull_request" {
        Write-Host "Pull request $($req.Body.action) : #$($req.Body.number)"
    }
    "issues" {
        Write-Host "Issue $($req.Body.action) : $($req.Body.issue.title)"
    }
    default {
        Write-Host "Type d'événement non géré spécifiquement."
    }
}

Push-OutputBinding -Name res -Value ([HttpResponseContext]@{
        StatusCode = [HttpStatusCode]::OK
        Body       = "Webhook reçu avec succès"
    })
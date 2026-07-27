function Get-GreetingResponse {
    param($Name)

    if (-not $Name) {
        $Name = "world"
    }
    return "Hello, $Name!"
}
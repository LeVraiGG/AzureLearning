BeforeAll {
    . "$PSScriptRoot\..\unitTestExplore\logic.ps1"
}

Describe "Get-GreetingResponse" {
    It "Renvoie un message personnalisé avec un nom" {
        $result = Get-GreetingResponse -Name "Guillaume"
        $result | Should -Be "Hello, Guillaume!"
    }

    It "Renvoie 'world' par défaut sans nom" {
        $result = Get-GreetingResponse -Name $null
        $result | Should -Be "Hello, world!"
    }
}
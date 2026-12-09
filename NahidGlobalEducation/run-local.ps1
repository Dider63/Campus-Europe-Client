param(
    [ValidateSet("SID", "ServiceName")]
    [string]$ConnectionMode = "SID",
    [string]$HostName = "localhost",
    [int]$Port = 1521,
    [string]$ConnectName = "xe",
    [string]$DbUser = "SYSTEM"
)

$ErrorActionPreference = "Stop"
Write-Host "Visa Processing Agency - Oracle local launcher" -ForegroundColor Cyan
Write-Host "Connection mode: $ConnectionMode"
Write-Host "Target: $HostName`:$Port / $ConnectName"
Write-Host "Username: $DbUser"

$securePassword = Read-Host "Enter the Oracle password (input is hidden)" -AsSecureString
$ptr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($securePassword)
try {
    $plainPassword = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($ptr)
    if ([string]::IsNullOrWhiteSpace($plainPassword)) { throw "Oracle password cannot be empty." }
    if ($ConnectionMode -eq "SID") {
        $env:DB_URL = "jdbc:oracle:thin:@${HostName}:${Port}:${ConnectName}"
    } else {
        $env:DB_URL = "jdbc:oracle:thin:@//${HostName}:${Port}/${ConnectName}"
    }
    $env:DB_USERNAME = $DbUser
    $env:DB_PASSWORD = $plainPassword
    $env:SERVER_PORT = "8082"

    if (-not (Get-Command mvn -ErrorAction SilentlyContinue)) {
        throw "Maven was not found. Install Maven 3.9+ or launch from IntelliJ using docs/ORACLE_CONNECTION_FIX.md."
    }
    mvn spring-boot:run
    if ($LASTEXITCODE -ne 0) { throw "Application stopped with exit code $LASTEXITCODE. Read the first ORA- error above." }
}
finally {
    if ($ptr -ne [IntPtr]::Zero) { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($ptr) }
    $plainPassword = $null
    $env:DB_PASSWORD = $null
    $securePassword = $null
}

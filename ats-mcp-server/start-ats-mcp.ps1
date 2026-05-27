# ─────────────────────────────────────────────────────────────────────────────
# Start ATS MCP Server via supergateway (Windows PowerShell)
# No global installs needed — uses npx.
#
# Prerequisites (run once from this folder):
#   npm install
#   npm run build
#
# Configuration:
#   Set ATS_API_KEY in a .env file in the NARWHAL folder, or as a system
#   environment variable. Never hardcode the key in this file.
#
# Usage:
#   .\start-ats-mcp.ps1
# ─────────────────────────────────────────────────────────────────────────────

$ErrorActionPreference = "Stop"

$ServerPath = Join-Path $PSScriptRoot "dist\index.js"
$Port       = if ($env:ATS_MCP_PORT) { $env:ATS_MCP_PORT } else { "8010" }

# Load ATS_API_KEY from .env in the parent NARWHAL folder if not already set
if (-not $env:ATS_API_KEY) {
    $EnvFile = Join-Path $PSScriptRoot "..\.env"
    if (Test-Path $EnvFile) {
        Get-Content $EnvFile | ForEach-Object {
            if ($_ -match '^\s*ATS_API_KEY\s*=\s*(.+)$') {
                # Strip surrounding quotes if present (e.g. ATS_API_KEY="value")
                $env:ATS_API_KEY = $Matches[1].Trim().Trim('"').Trim("'")
            }
        }
    }
}

if (-not $env:ATS_API_KEY) {
    Write-Error "ATS_API_KEY is not set.`nAdd it to a .env file in the NARWHAL folder:`n  ATS_API_KEY=your_key_here"
    exit 1
}

if (-not (Test-Path $ServerPath)) {
    Write-Error "dist\index.js not found. Run 'npm run build' first."
    exit 1
}

Write-Host "Starting ATS MCP Server on port $Port..." -ForegroundColor Cyan
Write-Host "Press Ctrl+C to stop." -ForegroundColor Yellow

npx --yes supergateway `
    --stdio "node $ServerPath" `
    --port $Port `
    --host 127.0.0.1 `
    --baseUrl /mcp `
    --outputTransport streamableHttp

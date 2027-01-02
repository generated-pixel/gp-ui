<#
.SYNOPSIS
  Builds and deploys the gp-ui demo & documentation site to Firebase Hosting.

.DESCRIPTION
  Runs preflight checks, refreshes codebase telemetry stats and SEO sitemap.xml,
  builds the monorepo packages (or demo only), verifies output assets
  (index.html, sitemap.xml, robots.txt), and deploys to Firebase Hosting.

.PARAMETER Project
  Firebase project ID override. Defaults to the "default" project in .firebaserc (generatedpixel-dev).

.PARAMETER PreviewChannel
  Optional Firebase Hosting preview channel name (e.g., 'pr-42' or 'staging').
  When omitted, deploys directly to the live hosting channel.

.PARAMETER Expires
  Expiration duration for preview channels (e.g., '7d', '14d'). Defaults to '7d'.

.PARAMETER Message
  Optional deploy message recorded in Firebase Hosting release history.

.PARAMETER DemoOnly
  If set, skips rebuilding workspace libraries and only runs `npm run build:demo`.

.PARAMETER SkipBuild
  If set, skips all build steps and deploys existing `dist/apps/gp-ui-demo/browser` output.

.PARAMETER SkipStats
  If set, skips regenerating Stats for Nerds telemetry (`npm run generate:stats`).

.PARAMETER DryRun
  If set, performs all preflight, generation, build, and output verification steps without deploying.

.EXAMPLE
  .\deploy-demo.ps1
  .\deploy-demo.ps1 -DemoOnly
  .\deploy-demo.ps1 -PreviewChannel staging -Expires 7d
  .\deploy-demo.ps1 -DemoOnly -DryRun
#>

[CmdletBinding()]
param(
  [string]$Project = '',
  [string]$PreviewChannel = '',
  [string]$Expires = '7d',
  [string]$Message = '',
  [switch]$DemoOnly,
  [switch]$SkipBuild,
  [switch]$SkipStats,
  [switch]$DryRun
)

$ErrorActionPreference = 'Stop'
$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Definition
Set-Location $ScriptDir

function Invoke-Checked {
  param(
    [Parameter(Mandatory = $true)]
    [string]$Label,
    [Parameter(Mandatory = $true)]
    [scriptblock]$Action
  )

  Write-Host "-> $Label" -ForegroundColor Yellow
  & $Action
  if ($LASTEXITCODE -ne 0) {
    throw "Step failed ($Label) with exit code $LASTEXITCODE."
  }
}

Write-Host ""
Write-Host "========================================================" -ForegroundColor Cyan
Write-Host "  @generatedpixel/gp-ui Demo — Firebase Hosting Deploy" -ForegroundColor Cyan
Write-Host "========================================================" -ForegroundColor Cyan
Write-Host ""

# 1. Read Firebase configuration
$FirebaseRcPath = Join-Path $ScriptDir ".firebaserc"
$FirebaseJsonPath = Join-Path $ScriptDir "firebase.json"

if (-not (Test-Path $FirebaseJsonPath)) {
  throw "Missing firebase.json at $FirebaseJsonPath"
}
if (-not (Test-Path $FirebaseRcPath)) {
  throw "Missing .firebaserc at $FirebaseRcPath"
}

$FirebaseRc = Get-Content -Raw $FirebaseRcPath | ConvertFrom-Json
$FirebaseJson = Get-Content -Raw $FirebaseJsonPath | ConvertFrom-Json

if (-not $Project) {
  $Project = $FirebaseRc.projects.default
}
$HostingSite = $FirebaseJson.hosting.site
$PublicDirRel = $FirebaseJson.hosting.public
$PublicDir = Join-Path $ScriptDir $PublicDirRel

Write-Host "Project:  $Project" -ForegroundColor White
Write-Host "Site:     $HostingSite" -ForegroundColor White
Write-Host "Output:   $PublicDirRel" -ForegroundColor White
if ($PreviewChannel) {
  Write-Host "Target:   Preview channel '$PreviewChannel' (expires in $Expires)" -ForegroundColor Magenta
} else {
  Write-Host "Target:   Live production channel (https://ui.generatedpixel.dev/)" -ForegroundColor Green
}
if ($DryRun) {
  Write-Host "Mode:     DRY RUN (no Firebase upload)" -ForegroundColor Yellow
}
Write-Host ""

# 2. Locate Firebase CLI
$UseNpx = $false
$FirebaseCmd = Get-Command firebase -ErrorAction SilentlyContinue
if (-not $FirebaseCmd) {
  $UseNpx = $true
  Write-Host "Global 'firebase' CLI not found; will invoke via 'npx firebase-tools'." -ForegroundColor DarkYellow
}

# 3. Refresh Stats & SEO Sitemap
if (-not $SkipStats) {
  Invoke-Checked "Refreshing codebase stats (generate:stats)" {
    npm run generate:stats
  }
}

Invoke-Checked "Generating SEO sitemap.xml (generate:sitemap)" {
  npm run generate:sitemap
}

# 4. Build Application
if (-not $SkipBuild) {
  if ($DemoOnly) {
    Invoke-Checked "Building gp-ui-demo (build:demo)" {
      npm run build:demo
    }
  } else {
    Invoke-Checked "Building full monorepo & gp-ui-demo (npm run build)" {
      npm run build
    }
  }
} else {
  Write-Host "-> Skipping build (-SkipBuild)" -ForegroundColor DarkGray
}

# 5. Verify Build & SEO Output
Write-Host "-> Verifying build & SEO output artifacts..." -ForegroundColor Yellow
$RequiredFiles = @('index.html', 'sitemap.xml', 'robots.txt')
foreach ($file in $RequiredFiles) {
  $fullPath = Join-Path $PublicDir $file
  if (-not (Test-Path $fullPath)) {
    throw "Required deploy artifact missing: $fullPath"
  }
}
Write-Host "   Verified index.html, sitemap.xml, and robots.txt in $PublicDirRel" -ForegroundColor Green

# 6. Build Deploy Arguments
$DeployArgs = @()
if ($PreviewChannel) {
  $DeployArgs += @('hosting:channel:deploy', $PreviewChannel, '--expires', $Expires, '--project', $Project)
} else {
  $DeployArgs += @('deploy', '--only', 'hosting', '--project', $Project)
  if ($Message) {
    $DeployArgs += @('--message', $Message)
  } else {
    $CorePkg = Get-Content -Raw (Join-Path $ScriptDir "packages/gp-ui/package.json") | ConvertFrom-Json
    $GitSha = ''
    try {
      $GitSha = (git rev-parse --short HEAD 2>$null).Trim()
    } catch {}
    $AutoMsg = if ($GitSha) { "Deploy gp-ui-demo v$($CorePkg.version) ($GitSha)" } else { "Deploy gp-ui-demo v$($CorePkg.version)" }
    $DeployArgs += @('--message', $AutoMsg)
  }
}

$DisplayCmd = if ($UseNpx) { "npx firebase-tools $($DeployArgs -join ' ')" } else { "firebase $($DeployArgs -join ' ')" }

if ($DryRun) {
  Write-Host ""
  Write-Host "========================================================" -ForegroundColor Green
  Write-Host "  DRY RUN COMPLETE — Ready to deploy!" -ForegroundColor Green
  Write-Host "  Command: $DisplayCmd" -ForegroundColor Cyan
  Write-Host "========================================================" -ForegroundColor Green
  exit 0
}

# 7. Verify Firebase Auth & Deploy
Invoke-Checked "Deploying to Firebase Hosting" {
  if ($UseNpx) {
    npx firebase-tools @DeployArgs
  } else {
    firebase @DeployArgs
  }
}

Write-Host ""
Write-Host "========================================================" -ForegroundColor Green
Write-Host "  Firebase Deployment Complete!" -ForegroundColor Green
if (-not $PreviewChannel) {
  Write-Host "  Live URL: https://ui.generatedpixel.dev/" -ForegroundColor Cyan
}
Write-Host "========================================================" -ForegroundColor Green

param(
  [Parameter(Mandatory = $true)]
  [ValidatePattern('^\d+\.\d+\.\d+\.\d+$')]
  [string]$Version
)

$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath (Join-Path $PSScriptRoot '..')
$branch = "home"
$tag = "v$Version"

function Assert-CommandSucceeded([string]$Step) {
  if ($LASTEXITCODE -ne 0) { throw "Échec de l’étape : $Step." }
}

$status = git status --porcelain
Assert-CommandSucceeded 'lecture Git'
if ($status) { throw 'Enregistre les modifications dans un commit avant de publier.' }
$currentBranch = git branch --show-current
Assert-CommandSucceeded 'lecture de la branche'
if ($currentBranch -ne $branch) { throw "La branche doit être $branch." }
$remote = git remote get-url origin
Assert-CommandSucceeded 'lecture du dépôt distant'
if ($remote -notmatch '^(https://github\.com/|git@github\.com:)fr-amongus/Home(\.git)?$') {
  throw 'Le dépôt origin doit être fr-amongus/Home.'
}
$package = Get-Content -Raw -LiteralPath 'desktop/Home-windows/package.json' | ConvertFrom-Json
if ($package.build.buildVersion -ne $Version) { throw 'La version Windows ne correspond pas.' }
$notes = Get-Content -Raw -LiteralPath 'desktop/Home-windows/CHANGELOG.md'
if (-not $notes.Contains("## $Version")) { throw 'Ajoute les notes de cette version au changelog.' }
$existingTag = git ls-remote --tags origin "refs/tags/$tag"
Assert-CommandSucceeded 'lecture du tag distant'
if ($existingTag) { throw "Le tag $tag existe déjà." }
git show-ref --verify --quiet "refs/tags/$tag"
if ($LASTEXITCODE -eq 0) { throw "Le tag local $tag existe déjà." }
$sha = git rev-parse HEAD
Assert-CommandSucceeded 'lecture du commit'

Write-Host "Publication de Home Windows $Version sur fr-amongus/Home."
if ((Read-Host "Saisis $Version pour confirmer") -ne $Version) {
  Write-Host 'Publication annulée.'
  exit 0
}
git push -u origin $branch
Assert-CommandSucceeded 'envoi de la branche'

Write-Host 'Attente de la compilation Windows dans GitHub Actions…'
$runId = $null
for ($attempt = 0; $attempt -lt 90; $attempt++) {
  $json = gh run list --repo fr-amongus/Home --workflow build-electron.yml --branch $branch --limit 20 --json databaseId,headSha,event
  Assert-CommandSucceeded 'lecture des compilations'
  $runs = $json | ConvertFrom-Json
  $run = $runs | Where-Object { $_.headSha -eq $sha -and $_.event -in @('push', 'workflow_dispatch') } | Select-Object -First 1
  if ($run) { $runId = $run.databaseId; break }
  if ($attempt -eq 5) {
    gh workflow run build-electron.yml --repo fr-amongus/Home --ref $branch -f "version=$Version"
    Assert-CommandSucceeded 'démarrage de la compilation'
  }
  Start-Sleep -Seconds 2
}
if (-not $runId) { throw 'Compilation introuvable. Consulte GitHub Actions avant de réessayer.' }
gh run watch $runId --repo fr-amongus/Home --exit-status
Assert-CommandSucceeded 'compilation Windows'

git tag $tag $sha
Assert-CommandSucceeded 'création du tag'
git push origin $tag
Assert-CommandSucceeded 'envoi du tag'
Write-Host "Le tag $tag est envoyé. GitHub Actions prépare la publication dans Releases."
Write-Host 'Consulte Actions pour suivre la publication finale.'

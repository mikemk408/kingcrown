# Next.js Window Reference Fixer
# This script finds and fixes common window/document references in Next.js projects

Write-Host "=== Next.js Window Reference Fixer ===" -ForegroundColor Cyan
Write-Host ""

# Check if we're in a Next.js project
if (-not (Test-Path "package.json")) {
    Write-Host "Error: No package.json found. Please run this script from your Next.js project root." -ForegroundColor Red
    exit 1
}

# Create backup directory
$backupDir = ".backup_$(Get-Date -Format 'yyyyMMdd_HHmmss')"
Write-Host "Creating backup in $backupDir..." -ForegroundColor Yellow
New-Item -ItemType Directory -Path $backupDir -Force | Out-Null

# Find all JS/JSX/TS/TSX files
$extensions = @("*.js", "*.jsx", "*.ts", "*.tsx")
$directories = @("app", "pages", "components", "src", "lib")
$files = @()

foreach ($dir in $directories) {
    if (Test-Path $dir) {
        foreach ($ext in $extensions) {
            $files += Get-ChildItem -Path $dir -Filter $ext -Recurse -File
        }
    }
}

if ($files.Count -eq 0) {
    Write-Host "No files found to process." -ForegroundColor Yellow
    exit 0
}

Write-Host "Found $($files.Count) files to check..." -ForegroundColor Green
Write-Host ""

$fixedFiles = 0
$patterns = @(
    @{
        Name = "Direct window access"
        Pattern = '(?<!typeof\s)(?<!\.)\bwindow\.'
        Context = 'window\.'
    },
    @{
        Name = "Direct document access"
        Pattern = '(?<!typeof\s)(?<!\.)\bdocument\.'
        Context = 'document\.'
    },
    @{
        Name = "localStorage access"
        Pattern = '\blocalStorage\.'
        Context = 'localStorage'
    },
    @{
        Name = "sessionStorage access"
        Pattern = '\bsessionStorage\.'
        Context = 'sessionStorage'
    }
)

foreach ($file in $files) {
    $content = Get-Content $file.FullName -Raw
    $originalContent = $content
    $needsFix = $false
    $hasUseClient = $content -match "^['\`"]use client['\`"]"
    
    # Check if file has issues
    foreach ($pattern in $patterns) {
        if ($content -match $pattern.Pattern) {
            $needsFix = $true
            break
        }
    }
    
    if (-not $needsFix) {
        continue
    }
    
    Write-Host "Processing: $($file.FullName)" -ForegroundColor Cyan
    
    # Backup original file
    $relativePath = $file.FullName.Replace((Get-Location).Path, "").TrimStart("\")
    $backupPath = Join-Path $backupDir $relativePath
    $backupParent = Split-Path $backupPath -Parent
    if (-not (Test-Path $backupParent)) {
        New-Item -ItemType Directory -Path $backupParent -Force | Out-Null
    }
    Copy-Item $file.FullName $backupPath -Force
    
    # If it's a React component and doesn't have 'use client', add it
    if (-not $hasUseClient -and ($content -match "export\s+(default\s+)?function" -or $content -match "export\s+(default\s+)?const.*=.*\(")) {
        Write-Host "  - Adding 'use client' directive" -ForegroundColor Yellow
        $content = "'use client'`n`n" + $content
    }
    
    # Wrap direct window/document access in typeof checks
    $lines = $content -split "`r?`n"
    $modified = $false
    
    for ($i = 0; $i -lt $lines.Count; $i++) {
        $line = $lines[$i]
        
        # Skip if already has typeof check or is in useEffect
        if ($line -match "typeof window" -or $line -match "typeof document" -or $line -match "useEffect") {
            continue
        }
        
        # Check for window/document/localStorage/sessionStorage usage
        if ($line -match '\b(window|document|localStorage|sessionStorage)\.' -and $line -notmatch "^\s*//") {
            if ($line -match "^(\s*)") {
                $indent = $matches[1]
            } else {
                $indent = ""
            }
            
            Write-Host "  - Wrapping line $($i+1) with typeof check" -ForegroundColor Yellow
            
            # Wrap the line with typeof check
            $lines[$i] = $indent + "if (typeof window !== 'undefined') {"
            $i++
            
            # Insert array at position
            $newLines = @($lines[0..($i-1)])
            $newLines += $indent + "  " + $line.TrimStart()
            $newLines += $indent + "}"
            if ($i -lt $lines.Count) {
                $newLines += $lines[$i..($lines.Count-1)]
            }
            $lines = $newLines
            
            $modified = $true
        }
    }
    
    if ($modified) {
        $content = $lines -join "`n"
    }
    
    # Save modified content
    Set-Content -Path $file.FullName -Value $content -NoNewline
    $fixedFiles++
    Write-Host "  ✓ Fixed" -ForegroundColor Green
    Write-Host ""
}

Write-Host ""
Write-Host "=== Summary ===" -ForegroundColor Cyan
Write-Host "Files processed: $fixedFiles" -ForegroundColor Green
Write-Host "Backup location: $backupDir" -ForegroundColor Yellow
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host "1. Review the changes in your files"
Write-Host "2. Run: pnpm run build"
Write-Host "3. If build fails, restore from backup directory"
Write-Host ""
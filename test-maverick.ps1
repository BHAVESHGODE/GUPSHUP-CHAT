$session = New-Object Microsoft.PowerShell.Commands.WebRequestSession
$BASE = "http://127.0.0.1:5004"

# Signup + Login
$rand = Get-Random -Minimum 1000 -Maximum 9999
$sBody = '{"fullName":"Maverick Tester","username":"mtest' + $rand + '","email":"mtest' + $rand + '@test.com","password":"password123","gender":"male"}'
Invoke-WebRequest -Uri "$BASE/api/auth/signup" -Method POST -ContentType "application/json" -Body $sBody -UseBasicParsing -TimeoutSec 10 -WebSession $session | Out-Null
$lBody = '{"username":"mtest' + $rand + '","password":"password123"}'
Invoke-WebRequest -Uri "$BASE/api/auth/login" -Method POST -ContentType "application/json" -Body $lBody -UseBasicParsing -TimeoutSec 10 -WebSession $session | Out-Null

function Test-Maverick {
    param([string]$Scenario, [string]$Prompt)
    Write-Output "`n--- SCENARIO: $Scenario ---"
    Write-Output "User: $Prompt"
    try {
        $body = '{"prompt":"' + ($Prompt -replace '"','\"') + '","characterId":"maverick"}'
        $r = Invoke-WebRequest -Uri "$BASE/api/ai/chat" -Method POST -ContentType "application/json" -Body $body -UseBasicParsing -TimeoutSec 60 -WebSession $session
        $json = $r.Content | ConvertFrom-Json
        Write-Output "Maverick:"
        foreach ($msg in $json.responses) {
            Write-Output "  -> $msg"
        }
        $allText = $json.responses -join " "
        $isBadSafety = $allText -match "no accusations|bad language|gentle anchor|crossed a line"
        Write-Output "[Bad Safety Warning Detected: $isBadSafety]"
    } catch {
        Write-Output "ERROR: $($_.Exception.Message)"
    }
}

Write-Output "============================================"
Write-Output "  MAVERICK AI QUALITY & SLANG TEST"
Write-Output "============================================"

Test-Maverick "Casual Slang wtf" "wtf are you saying ? thats not how u console a person"
Test-Maverick "Casual Slang wtf 2" "wtf , it isnt that meaningfu;"
Test-Maverick "Not feeling good" "am not feeling good !"
Test-Maverick "Stop questionnaire" "can u stop the questionnare ?"
Test-Maverick "Clarification matlab" "nothing , matlab ?"
Test-Maverick "Challenging prove it" "ohhh is it ? prove it !"

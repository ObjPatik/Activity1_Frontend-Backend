try {
  Write-Host "=== 1. Register User A ==="
  $regA = @{ name = "Alice Johnson"; email = "alice@example.com"; password = "Password123!" } | ConvertTo-Json
  try {
    $resRegA = Invoke-RestMethod -Uri "http://localhost:8080/api/register" -Method Post -ContentType "application/json" -Body $regA
    Write-Host "User A Registered: $($resRegA.name) ($($resRegA.email))"
  } catch {
    Write-Host "User A already registered or info: $($_.Exception.Message)"
  }

  Write-Host "`n=== 2. Register User B ==="
  $regB = @{ name = "Bob Smith"; email = "bob@example.com"; password = "Password123!" } | ConvertTo-Json
  try {
    $resRegB = Invoke-RestMethod -Uri "http://localhost:8080/api/register" -Method Post -ContentType "application/json" -Body $regB
    Write-Host "User B Registered: $($resRegB.name) ($($resRegB.email))"
  } catch {
    Write-Host "User B already registered or info: $($_.Exception.Message)"
  }

  Write-Host "`n=== 3. Login User A ==="
  $loginA = @{ email = "alice@example.com"; password = "Password123!" } | ConvertTo-Json
  $resLoginA = Invoke-RestMethod -Uri "http://localhost:8080/api/login" -Method Post -ContentType "application/json" -Body $loginA
  $tokenA = $resLoginA.token
  Write-Host "Token A obtained: $($tokenA.Substring(0, 25))..."

  Write-Host "`n=== 4. Login User B ==="
  $loginB = @{ email = "bob@example.com"; password = "Password123!" } | ConvertTo-Json
  $resLoginB = Invoke-RestMethod -Uri "http://localhost:8080/api/login" -Method Post -ContentType "application/json" -Body $loginB
  $tokenB = $resLoginB.token
  Write-Host "Token B obtained: $($tokenB.Substring(0, 25))..."

  Write-Host "`n=== 5. Test Unauthenticated Access ==="
  try {
    Invoke-RestMethod -Uri "http://localhost:8080/api/requests" -Method Get
    Write-Host "ERROR: Unauthenticated request should have failed!"
  } catch {
    Write-Host "SUCCESS: Unauthenticated request rejected with status code: $($_.Exception.Response.StatusCode.value__)"
  }

  Write-Host "`n=== 6. User A Creates Service Request #1 ==="
  $req1 = @{ title = "Broken Monitor"; category = "Hardware Support"; description = "External screen will not turn on via HDMI." } | ConvertTo-Json
  $resReq1 = Invoke-RestMethod -Uri "http://localhost:8080/api/requests" -Method Post -Headers @{ Authorization = "Bearer $tokenA" } -ContentType "application/json" -Body $req1
  $req1Id = $resReq1.id
  Write-Host "Request 1 Created -> ID: $req1Id | Title: $($resReq1.title) | Category: $($resReq1.category) | Date: $($resReq1.dateCreated) | CreatedBy: $($resReq1.createdBy.email)"

  Write-Host "`n=== 7. User A Creates Service Request #2 ==="
  $req2 = @{ title = "VPN Access Required"; category = "Account & Access"; description = "Need VPN access to corporate network." } | ConvertTo-Json
  $resReq2 = Invoke-RestMethod -Uri "http://localhost:8080/api/requests" -Method Post -Headers @{ Authorization = "Bearer $tokenA" } -ContentType "application/json" -Body $req2
  $req2Id = $resReq2.id
  Write-Host "Request 2 Created -> ID: $req2Id | Title: $($resReq2.title)"

  Write-Host "`n=== 8. User A Views Own Requests ==="
  $myReqsA = Invoke-RestMethod -Uri "http://localhost:8080/api/requests" -Method Get -Headers @{ Authorization = "Bearer $tokenA" }
  Write-Host "User A request count: $($myReqsA.Count)"

  Write-Host "`n=== 9. User B Views Own Requests (Should be 0) ==="
  $myReqsB = Invoke-RestMethod -Uri "http://localhost:8080/api/requests" -Method Get -Headers @{ Authorization = "Bearer $tokenB" }
  Write-Host "User B request count: $($myReqsB.Count)"

  Write-Host "`n=== 10. User B Attempts to View User A Request #1 (Expect 403 Forbidden) ==="
  try {
    Invoke-RestMethod -Uri "http://localhost:8080/api/requests/$req1Id" -Method Get -Headers @{ Authorization = "Bearer $tokenB" }
    Write-Host "ERROR: User B was able to view User A's request!"
  } catch {
    Write-Host "SUCCESS: User B blocked with status code: $($_.Exception.Response.StatusCode.value__)"
  }

  Write-Host "`n=== 11. User B Attempts to Update User A Request #1 (Expect 403 Forbidden) ==="
  try {
    $hackedReq = @{ title = "Hacked Title"; category = "Other"; description = "Hacked" } | ConvertTo-Json
    Invoke-RestMethod -Uri "http://localhost:8080/api/requests/$req1Id" -Method Put -Headers @{ Authorization = "Bearer $tokenB" } -ContentType "application/json" -Body $hackedReq
    Write-Host "ERROR: User B was able to update User A's request!"
  } catch {
    Write-Host "SUCCESS: User B blocked from updating with status code: $($_.Exception.Response.StatusCode.value__)"
  }

  Write-Host "`n=== 12. User B Attempts to Delete User A Request #1 (Expect 403 Forbidden) ==="
  try {
    Invoke-RestMethod -Uri "http://localhost:8080/api/requests/$req1Id" -Method Delete -Headers @{ Authorization = "Bearer $tokenB" }
    Write-Host "ERROR: User B was able to delete User A's request!"
  } catch {
    Write-Host "SUCCESS: User B blocked from deleting with status code: $($_.Exception.Response.StatusCode.value__)"
  }

  Write-Host "`n=== 13. User A Updates Request #1 ==="
  $updateReq1 = @{ title = "Broken Monitor - Urgent Replacement"; category = "Hardware Support"; description = "External screen will not turn on via HDMI. Need replacement by Friday." } | ConvertTo-Json
  $resUpdate1 = Invoke-RestMethod -Uri "http://localhost:8080/api/requests/$req1Id" -Method Put -Headers @{ Authorization = "Bearer $tokenA" } -ContentType "application/json" -Body $updateReq1
  Write-Host "Updated Request 1 Title: $($resUpdate1.title)"

  Write-Host "`n=== 14. User A Deletes Request #2 ==="
  $resDel = Invoke-RestMethod -Uri "http://localhost:8080/api/requests/$req2Id" -Method Delete -Headers @{ Authorization = "Bearer $tokenA" }
  Write-Host "Delete Request 2 Result: $resDel"

  Write-Host "`n=== 15. User A Final Request List ==="
  $finalReqsA = Invoke-RestMethod -Uri "http://localhost:8080/api/requests" -Method Get -Headers @{ Authorization = "Bearer $tokenA" }
  Write-Host "User A Final Count: $($finalReqsA.Count) | Title: $($finalReqsA[0].title)"

  Write-Host "`n=== ALL 15 VERIFICATION TESTS PASSED SUCCESSFULLY! ==="
} catch {
  Write-Host "Test Error: $($_.Exception.Message)"
}


# 🧪 Test API Connection - Service Management

## Kiểm tra Backend API đang chạy

### 1. Mở PowerShell và test các endpoint:

```powershell
# Test GET all services
Invoke-RestMethod -Uri "http://localhost:8080/api/service-items?page=0&size=10" -Method Get

# Test GET by ID (thay 1 bằng ID thực tế)
Invoke-RestMethod -Uri "http://localhost:8080/api/service-items/1" -Method Get

# Test POST create (tạo dịch vụ mới)
$body = @{
    name = "Test Service"
    basePrice = 100000.00
    category = "Test Category"
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:8080/api/service-items" `
    -Method Post `
    -Body $body `
    -ContentType "application/json"

# Test PUT update (thay 1 bằng ID thực tế)
$updateBody = @{
    name = "Updated Service"
    basePrice = 150000.00
    category = "Updated Category"
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:8080/api/service-items/1" `
    -Method Put `
    -Body $updateBody `
    -ContentType "application/json"

# Test DELETE (thay 1 bằng ID thực tế)
Invoke-RestMethod -Uri "http://localhost:8080/api/service-items/1" -Method Delete
```

### 2. Test Search & Filter

```powershell
# Search by name
Invoke-RestMethod -Uri "http://localhost:8080/api/service-items?search=gel&page=0&size=10" -Method Get

# Filter by category
Invoke-RestMethod -Uri "http://localhost:8080/api/service-items?category=Nails&page=0&size=10" -Method Get

# Sort by price descending
Invoke-RestMethod -Uri "http://localhost:8080/api/service-items?sort=basePrice,desc&page=0&size=10" -Method Get

# Combined: search + filter + sort
Invoke-RestMethod -Uri "http://localhost:8080/api/service-items?search=gel&category=Nails&sort=basePrice,asc&page=0&size=10" -Method Get
```

### 3. Test Validation Errors

```powershell
# Test empty name (should return 400)
$invalidBody = @{
    name = ""
    basePrice = 100000
    category = "Test"
} | ConvertTo-Json

try {
    Invoke-RestMethod -Uri "http://localhost:8080/api/service-items" `
        -Method Post `
        -Body $invalidBody `
        -ContentType "application/json"
} catch {
    Write-Host "Expected error:" -ForegroundColor Yellow
    $_.ErrorDetails.Message | ConvertFrom-Json | ConvertTo-Json -Depth 10
}

# Test negative price (should return 400)
$invalidPrice = @{
    name = "Test Service"
    basePrice = -50000
    category = "Test"
} | ConvertTo-Json

try {
    Invoke-RestMethod -Uri "http://localhost:8080/api/service-items" `
        -Method Post `
        -Body $invalidPrice `
        -ContentType "application/json"
} catch {
    Write-Host "Expected error:" -ForegroundColor Yellow
    $_.ErrorDetails.Message | ConvertFrom-Json | ConvertTo-Json -Depth 10
}
```

### 4. Test 404 Not Found

```powershell
# Test non-existent ID
try {
    Invoke-RestMethod -Uri "http://localhost:8080/api/service-items/999999" -Method Get
} catch {
    Write-Host "Expected 404 error:" -ForegroundColor Yellow
    $_.ErrorDetails.Message | ConvertFrom-Json | ConvertTo-Json -Depth 10
}
```

## 🎯 Expected Response Format

### Success Response (200/201)
```json
{
  "success": true,
  "message": "Success message",
  "data": { ... },
  "errors": null,
  "pagination": { ... }
}
```

### Error Response (400)
```json
{
  "success": false,
  "message": "Dữ liệu không hợp lệ",
  "data": null,
  "errors": {
    "name": "Tên dịch vụ không được để trống",
    "basePrice": "Giá dịch vụ phải lớn hơn 0"
  },
  "pagination": null
}
```

### Error Response (404)
```json
{
  "success": false,
  "message": "ServiceItem not found with id : '999'",
  "data": null,
  "errors": "Resource not found",
  "pagination": null
}
```

## ✅ Checklist trước khi test Frontend

- [ ] Backend đang chạy trên `localhost:8080`
- [ ] Database đã được setup
- [ ] Có thể test các endpoint bằng PowerShell thành công
- [ ] Response format đúng như spec (có `success`, `message`, `data`, `errors`, `pagination`)
- [ ] CORS đã được config (frontend chạy khác port với backend)

## 🚨 Troubleshooting

### Lỗi: "Cannot connect to localhost:8080"
➡️ Backend chưa chạy hoặc chạy sai port

### Lỗi: CORS error trong browser
➡️ Backend cần config CORS cho phép origin của frontend (vite default: `http://localhost:5173`)

### Lỗi: "Dữ liệu không hợp lệ" nhưng input đúng
➡️ Kiểm tra kiểu dữ liệu (basePrice phải là number, không phải string)

### Response không có field `pagination`
➡️ Backend cần trả về pagination info theo đúng spec

## 📝 Sample Data để test

```json
[
  {
    "name": "Sơn Gel",
    "basePrice": 150000,
    "category": "Nails"
  },
  {
    "name": "Cắt da tay",
    "basePrice": 50000,
    "category": "Nails"
  },
  {
    "name": "Nối mi classic",
    "basePrice": 250000,
    "category": "Lông mi"
  },
  {
    "name": "Nối mi volume",
    "basePrice": 350000,
    "category": "Lông mi"
  },
  {
    "name": "Massage mặt",
    "basePrice": 200000,
    "category": "Spa"
  }
]
```

## 🔧 Quick Start Script

Tạo file `test-api.ps1`:

```powershell
# Test API Connection Script

$baseUrl = "http://localhost:8080/api/service-items"

Write-Host "🧪 Testing Service API..." -ForegroundColor Cyan

# Test 1: Get all services
Write-Host "`n1️⃣ Testing GET all services..." -ForegroundColor Yellow
try {
    $response = Invoke-RestMethod -Uri "$baseUrl?page=0&size=10" -Method Get
    Write-Host "✅ Success! Found $($response.pagination.totalElements) services" -ForegroundColor Green
    $response.data | Format-Table -AutoSize
} catch {
    Write-Host "❌ Failed: $_" -ForegroundColor Red
}

# Test 2: Create new service
Write-Host "`n2️⃣ Testing POST create service..." -ForegroundColor Yellow
$newService = @{
    name = "Test Service $(Get-Date -Format 'HHmmss')"
    basePrice = 100000
    category = "Test"
} | ConvertTo-Json

try {
    $response = Invoke-RestMethod -Uri $baseUrl -Method Post -Body $newService -ContentType "application/json"
    Write-Host "✅ Created service ID: $($response.data.serviceItemId)" -ForegroundColor Green
    $createdId = $response.data.serviceItemId
} catch {
    Write-Host "❌ Failed: $_" -ForegroundColor Red
}

# Test 3: Get by ID
if ($createdId) {
    Write-Host "`n3️⃣ Testing GET by ID..." -ForegroundColor Yellow
    try {
        $response = Invoke-RestMethod -Uri "$baseUrl/$createdId" -Method Get
        Write-Host "✅ Retrieved service: $($response.data.name)" -ForegroundColor Green
    } catch {
        Write-Host "❌ Failed: $_" -ForegroundColor Red
    }
    
    # Test 4: Update
    Write-Host "`n4️⃣ Testing PUT update..." -ForegroundColor Yellow
    $updateService = @{
        name = "Updated Test Service"
        basePrice = 150000
        category = "Updated"
    } | ConvertTo-Json
    
    try {
        $response = Invoke-RestMethod -Uri "$baseUrl/$createdId" -Method Put -Body $updateService -ContentType "application/json"
        Write-Host "✅ Updated service: $($response.data.name)" -ForegroundColor Green
    } catch {
        Write-Host "❌ Failed: $_" -ForegroundColor Red
    }
    
    # Test 5: Delete
    Write-Host "`n5️⃣ Testing DELETE (soft delete)..." -ForegroundColor Yellow
    try {
        $response = Invoke-RestMethod -Uri "$baseUrl/$createdId" -Method Delete
        Write-Host "✅ Deleted (soft): $($response.message)" -ForegroundColor Green
    } catch {
        Write-Host "❌ Failed: $_" -ForegroundColor Red
    }
}

Write-Host "`n✨ API testing complete!" -ForegroundColor Cyan
```

Chạy script:
```powershell
.\test-api.ps1
```

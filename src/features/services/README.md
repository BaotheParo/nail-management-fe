# Module Quản lý Dịch vụ (Service Management)

## 📋 Tổng quan

Module này quản lý các dịch vụ làm đẹp của salon (nail, lông mi, spa...) với đầy đủ chức năng CRUD.

## 🎯 Chức năng

### 1. **Xem danh sách dịch vụ (Read)**
- Hiển thị bảng danh sách dịch vụ với phân trang
- Tìm kiếm theo tên (debounce 0.5s)
- Lọc theo danh mục
- Sắp xếp (ID, tên, giá - ASC/DESC)

### 2. **Tạo dịch vụ mới (Create)**
- Form modal với validation
- Hiển thị lỗi từ backend (400 Bad Request)
- Auto-refresh danh sách sau khi tạo

### 3. **Cập nhật dịch vụ (Update)**
- Load chi tiết dịch vụ trước khi edit
- Form modal với validation
- Xử lý 404 Not Found và 400 Bad Request
- Auto-refresh danh sách sau khi cập nhật

### 4. **Xóa dịch vụ (Delete)**
- Confirmation modal
- **Soft delete** - không xóa thật trong database
- Chỉ set status = 'DELETED'
- Auto-refresh danh sách sau khi xóa

## 🔌 API Integration

### Base URL
```
http://localhost:8080/api
```

### Endpoints

#### 1. GET `/api/service-items` - Lấy danh sách
**Query Parameters:**
- `page`: String (ví dụ: "0") - Trang hiện tại
- `size`: String (ví dụ: "10") - Số item/trang
- `sort`: String (ví dụ: "serviceItemId,desc") - Sắp xếp
- `search`: String (optional) - Tìm kiếm theo tên
- `category`: String (optional) - Lọc theo danh mục

**Response 200 OK:**
```json
{
  "success": true,
  "message": "Lấy danh sách dịch vụ thành công",
  "data": [
    {
      "serviceItemId": 1,
      "name": "Sơn Gel",
      "basePrice": 150000.00,
      "category": "Nails",
      "status": "ACTIVE"
    }
  ],
  "errors": null,
  "pagination": {
    "page": 0,
    "size": 10,
    "totalElements": 15,
    "totalPages": 2,
    "last": false
  }
}
```

#### 2. GET `/api/service-items/{id}` - Lấy chi tiết
**Response 200 OK:**
```json
{
  "success": true,
  "message": "Lấy chi tiết dịch vụ thành công",
  "data": {
    "serviceItemId": 1,
    "name": "Sơn Gel",
    "basePrice": 150000.00,
    "category": "Nails",
    "status": "ACTIVE"
  },
  "errors": null,
  "pagination": null
}
```

**Response 404 Not Found:**
```json
{
  "success": false,
  "message": "ServiceItem not found with id : '999'",
  "data": null,
  "errors": "Resource not found",
  "pagination": null
}
```

#### 3. POST `/api/service-items` - Tạo mới
**Request Body:**
```json
{
  "name": "Nối mi classic",
  "basePrice": 250000.00,
  "category": "Lông mi"
}
```

**Response 201 Created:**
```json
{
  "success": true,
  "message": "Tạo dịch vụ mới thành công",
  "data": {
    "serviceItemId": 3,
    "name": "Nối mi classic",
    "basePrice": 250000.00,
    "category": "Lông mi",
    "status": "ACTIVE"
  },
  "errors": null,
  "pagination": null
}
```

**Response 400 Bad Request (Validation Errors):**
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

#### 4. PUT `/api/service-items/{id}` - Cập nhật
**Request Body:** (giống POST)
```json
{
  "name": "Sơn Gel (Update)",
  "basePrice": 160000.00,
  "category": "Nails"
}
```

**Response 200 OK:** (giống POST response)

**Response 400/404:** (giống GET by ID)

#### 5. DELETE `/api/service-items/{id}` - Xóa (Soft Delete)
**Response 200 OK:**
```json
{
  "success": true,
  "message": "Xóa dịch vụ thành công (soft delete)",
  "data": "Xóa dịch vụ thành công (soft delete)",
  "errors": null,
  "pagination": null
}
```

**Response 404 Not Found:** (giống GET by ID)

## 📁 Cấu trúc File

```
src/features/services/
├── pages/
│   └── ServicesPage.jsx    # Main component with full CRUD
└── README.md               # Documentation (file này)

src/api/
└── serviceAPI.js           # API service layer
```

## 🎨 UI/UX Features

- **Debounce Search**: Tự động search sau 0.5s khi gõ
- **Live Validation**: Hiển thị lỗi real-time từ backend
- **Smooth Animations**: Slide-up modal, fade notifications
- **Pastel Theme**: Pink, Purple, Blue - phù hợp salon
- **Montserrat Font**: Professional và modern
- **Responsive Design**: Mobile-friendly table

## ⚠️ Lưu ý quan trọng

### Soft Delete Pattern
- Backend sử dụng **@SQLDelete** và **@Where(status = 'ACTIVE')**
- DELETE không xóa thật, chỉ set `status = 'DELETED'`
- Các dịch vụ đã xóa tự động "biến mất" khỏi danh sách
- Đảm bảo tham chiếu trong hóa đơn cũ không bị lỗi

### Validation Rules (Backend)
- **name**: Không được để trống, max 255 ký tự
- **basePrice**: Phải > 0, kiểu decimal(10,2)
- **category**: Không được để trống, max 100 ký tự

### Error Handling
Frontend xử lý đầy đủ:
- ✅ 200 OK - Success
- ✅ 201 Created - Tạo thành công
- ✅ 400 Bad Request - Validation errors (hiển thị dưới input)
- ✅ 404 Not Found - Resource không tồn tại
- ✅ Network errors - Hiển thị thông báo lỗi

## 🚀 Cách sử dụng

1. **Start Backend**: Đảm bảo backend chạy trên `localhost:8080`
2. **Navigate**: Truy cập `/services` trên frontend
3. **CRUD Operations**: 
   - Click "Tạo mới" để thêm dịch vụ
   - Click icon Pencil để sửa
   - Click icon Trash để xóa (có confirmation)
   - Dùng search box và filters

## 🔄 Data Flow

```
User Action → Component Handler → serviceAPI → Backend
                                             ↓
User Sees Result ← Update State ← Response ← Backend
```

### Example: Create Service
1. User clicks "Tạo mới" button
2. Modal opens with empty form
3. User fills: name="Sơn gel", basePrice=150000, category="Nails"
4. User clicks "Lưu"
5. `handleCreateSubmit()` calls `serviceAPI.create()`
6. API sends POST to `/api/service-items`
7. Backend validates and returns 201 or 400
8. Frontend:
   - If 201: Show success notification, close modal, refresh list
   - If 400: Show validation errors under inputs
9. User sees updated service list

## 📊 Pagination Logic

- **Default**: 10 items per page
- **Controls**: Previous/Next buttons
- **Info**: "Hiển thị X trong tổng số Y dịch vụ"
- **Status**: "Trang X / Y"
- **Auto-disable**: Buttons disabled at boundaries

## 🎯 Future Enhancements

- [ ] Export to Excel
- [ ] Bulk actions (delete multiple)
- [ ] Service image upload
- [ ] Price history tracking
- [ ] Service categories management (separate CRUD)
- [ ] Advanced filters (price range, status)

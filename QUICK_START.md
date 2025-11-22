# 🚀 Quick Start Guide - Nail Salon Management System

## ✅ Hoàn thành Module: Service Management

Module **Quản lý Dịch vụ** đã sẵn sàng để test!

## 📋 Prerequisites (Yêu cầu)

### Backend
- [ ] Spring Boot backend chạy trên `http://localhost:8080`
- [ ] Database đã setup
- [ ] CORS đã config cho frontend origin (`http://localhost:5173`)
- [ ] Endpoint `/api/service-items` hoạt động

### Frontend
- [ ] Node.js đã cài đặt
- [ ] Dependencies đã install (`npm install`)

## 🎯 Bước 1: Test Backend API

Mở PowerShell và chạy lệnh test:

```powershell
# Test GET all services
Invoke-RestMethod -Uri "http://localhost:8080/api/service-items?page=0&size=10" -Method Get
```

**Nếu thành công**, bạn sẽ thấy response:
```json
{
  "success": true,
  "message": "Lấy danh sách dịch vụ thành công",
  "data": [...],
  "pagination": {...}
}
```

**Nếu lỗi**:
- ❌ "Cannot connect" → Backend chưa chạy
- ❌ 404 Not Found → Endpoint sai hoặc backend chưa có route này
- ❌ 500 Internal Error → Database chưa setup hoặc lỗi backend code

➡️ **Xem chi tiết test trong file `TEST_API.md`**

## 🎯 Bước 2: Start Frontend

```powershell
cd "d:\Project CV\SWP391_FrontEnd"
npm run dev
```

Bạn sẽ thấy:
```
  VITE v7.1.6  ready in XXX ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
  ➜  press h + enter to show help
```

## 🎯 Bước 3: Truy cập Application

Mở browser và vào:
```
http://localhost:5173/services
```

hoặc chỉ:
```
http://localhost:5173/
```
(Sẽ tự động redirect sang `/services`)

## 🎨 Giao diện bạn sẽ thấy

### 1. Header
- Logo "Nail Salon" với icon sparkle
- Title "Quản lý Dịch vụ"

### 2. Controls (Hàng đầu)
- **Ô tìm kiếm**: Gõ từ khóa → tự động search sau 0.5s
- **Dropdown Category**: Chọn danh mục để lọc
- **Dropdown Sort**: Sắp xếp theo ID/Tên/Giá
- **Button "Tạo mới"**: Màu pink-purple gradient

### 3. Bảng dữ liệu
Các cột:
- ID
- Tên dịch vụ
- Giá (format VNĐ)
- Danh mục
- Trạng thái (ACTIVE)
- Thao tác (icon Pencil = Sửa, icon Trash = Xóa)

### 4. Pagination (Cuối bảng)
- "Hiển thị X trong tổng số Y dịch vụ"
- Buttons: Trước | Trang X/Y | Sau

### 5. Sidebar (Bên trái)
- Dịch vụ (active - màu gradient)
- Khách hàng (placeholder)
- Đặt lịch (placeholder)
- Hóa đơn (placeholder)

## 🧪 Test các chức năng

### ✅ Test 1: Tìm kiếm
1. Gõ "gel" vào ô tìm kiếm
2. Đợi 0.5 giây
3. Bảng tự động cập nhật → chỉ hiển thị dịch vụ có chữ "gel"

### ✅ Test 2: Lọc danh mục
1. Click dropdown "Tất cả danh mục"
2. Chọn "Nails"
3. Bảng hiển thị chỉ dịch vụ category = "Nails"

### ✅ Test 3: Sắp xếp
1. Click dropdown sort
2. Chọn "Giá cao đến thấp"
3. Bảng re-order theo giá giảm dần

### ✅ Test 4: Tạo mới dịch vụ
1. Click nút "Tạo mới" (màu hồng-tím)
2. Modal bật lên với form 3 fields
3. Điền:
   - Tên: "Test Service"
   - Giá: 100000
   - Danh mục: "Test"
4. Click "Lưu"
5. Thấy notification màu xanh "Tạo dịch vụ mới thành công"
6. Modal đóng, bảng refresh, service mới xuất hiện

### ✅ Test 5: Validation (Tạo mới với data sai)
1. Click "Tạo mới"
2. Để trống tên, nhập giá = -50000
3. Click "Lưu"
4. Thấy:
   - Viền đỏ ở input Tên
   - Text đỏ bên dưới: "Tên dịch vụ không được để trống"
   - Viền đỏ ở input Giá
   - Text đỏ bên dưới: "Giá dịch vụ phải lớn hơn 0"
5. Notification đỏ: "Dữ liệu không hợp lệ"

### ✅ Test 6: Sửa dịch vụ
1. Click icon Pencil (bút chì) ở một dòng
2. Modal bật lên với data đã fill sẵn
3. Sửa tên thành "Updated Service"
4. Click "Lưu"
5. Notification xanh "Cập nhật dịch vụ thành công"
6. Bảng refresh, tên đã đổi

### ✅ Test 7: Xóa dịch vụ
1. Click icon Trash (thùng rác) ở một dòng
2. Modal xác nhận hiện lên: "Bạn có chắc chắn muốn xóa dịch vụ 'XXX' không?"
3. Click "Xóa" (button đỏ)
4. Notification xanh "Xóa dịch vụ thành công (soft delete)"
5. Modal đóng, bảng refresh, service biến mất

### ✅ Test 8: Pagination
1. Nếu có > 10 services, thấy "Trang 1/2" (hoặc hơn)
2. Click "Sau"
3. Trang chuyển sang 2, bảng load 10 items tiếp theo
4. Click "Trước"
5. Quay về trang 1

## 🎨 Chi tiết UI

### Theme Colors
- **Pink**: Buttons, active sidebar, notifications
- **Purple**: Gradient với pink
- **Blue**: Background gradient soft
- **Gray**: Text, borders
- **Green**: Success notifications
- **Red**: Error notifications, delete button

### Font
- **Montserrat**: Tất cả text
- Weights: 300 (light), 400 (regular), 500 (medium), 600 (semibold), 700 (bold), 800 (extrabold)

### Animations
- **Modal**: Slide-up from bottom
- **Notification**: Fade in, auto-dismiss sau 3s
- **Buttons**: Hover effects (scale, shadow)
- **Inputs**: Focus border color change

## 🐛 Troubleshooting (Xử lý lỗi)

### ❌ Lỗi: "Không thể tải danh sách dịch vụ"
**Nguyên nhân**: Backend không phản hồi  
**Fix**:
1. Kiểm tra backend đang chạy: `http://localhost:8080/api/service-items`
2. Kiểm tra CORS config trong backend
3. Xem console log trong browser (F12 → Console)

### ❌ Lỗi: CORS policy blocked
**Nguyên nhân**: Backend chưa cho phép origin của frontend  
**Fix**: Thêm CORS config trong Spring Boot:
```java
@Configuration
public class CorsConfig {
    @Bean
    public WebMvcConfigurer corsConfigurer() {
        return new WebMvcConfigurer() {
            @Override
            public void addCorsMappings(CorsRegistry registry) {
                registry.addMapping("/api/**")
                    .allowedOrigins("http://localhost:5173")
                    .allowedMethods("GET", "POST", "PUT", "DELETE");
            }
        };
    }
}
```

### ❌ Lỗi: Bảng trống, không có dữ liệu
**Nguyên nhân**: Database chưa có data hoặc tất cả đã bị xóa (soft delete)  
**Fix**: 
1. Seed database với sample data
2. Hoặc dùng form "Tạo mới" để thêm dịch vụ

### ❌ Lỗi: Validation không hoạt động
**Nguyên nhân**: Backend không trả về `errors` object  
**Fix**: Đảm bảo backend có:
- `@Valid` trong Controller
- `GlobalExceptionHandler` xử lý `MethodArgumentNotValidException`
- Response format đúng:
```json
{
  "success": false,
  "errors": {
    "name": "error message",
    "basePrice": "error message"
  }
}
```

### ❌ Lỗi: "ServiceItem not found" khi Edit/Delete
**Nguyên nhân**: Service đã bị xóa (soft delete) hoặc ID không tồn tại  
**Fix**: Refresh trang, dùng service khác

## 📁 Files để reference

| File | Mục đích |
|------|----------|
| `SERVICE_MODULE_COMPLETE.md` | Tổng quan toàn bộ implementation |
| `TEST_API.md` | Test backend API với PowerShell |
| `src/features/services/README.md` | Chi tiết API integration |
| `src/features/services/pages/ServicesPage.jsx` | Main component (639 dòng) |
| `src/api/serviceAPI.js` | API service layer |
| `src/layout/NailSalonLayout.jsx` | Sidebar layout |

## 🎯 Next Steps (Sau khi test xong Services)

Khi module Services chạy ổn, cung cấp spec API cho module tiếp theo:

1. **Customers** (Quản lý Khách hàng)
   - API endpoints, fields, validation
   - Business logic (nếu có)

2. **Bookings** (Quản lý Đặt lịch)
   - Liên kết với Customers & Services
   - Status flow (Pending → Confirmed → Completed)

3. **Invoices** (Quản lý Hóa đơn)
   - Liên kết với Bookings
   - Tính toán tiền, giảm giá

## 💡 Pro Tips

### Development
- Dùng **React DevTools** (extension Chrome/Firefox) để debug
- Dùng **Network tab** (F12) để xem API requests/responses
- Dùng **Console** để xem errors

### API Testing
- Dùng **Postman** hoặc **Insomnia** cho test phức tạp
- Dùng PowerShell script trong `TEST_API.md` cho quick test

### Code Changes
- Vite có **Hot Module Replacement** (HMR) - tự động reload khi code thay đổi
- Không cần restart server, chỉ cần save file

## 📞 Support

Nếu gặp vấn đề:
1. Check console log (F12 → Console)
2. Check network tab (F12 → Network)
3. Check backend log
4. Đọc lại file documentation:
   - `SERVICE_MODULE_COMPLETE.md`
   - `TEST_API.md`
   - `src/features/services/README.md`

## 🎉 Enjoy!

Module Services đã sẵn sàng, test thử nhé! 🚀

Khi nào cần implement module tiếp theo (Customers/Bookings/Invoices), hãy cung cấp API spec như bạn đã làm với Services. Pattern này sẽ được reuse! 😊

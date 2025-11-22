# 🧪 VietQR & PDF Export - Quick Test Guide

## Test Environment Setup
1. Backend server đang chạy và có API endpoints:
   - `POST /api/invoices`
   - `GET /api/invoices/{id}`
   - `GET /api/invoices/{id}/pdf`
2. Frontend dev server: `npm run dev`
3. Login với tài khoản có role phù hợp

---

## Test Case 1: Tạo hóa đơn và xem QR (POS)

### Steps:
1. Vào trang **Tạo Hóa đơn (POS)**
2. Chọn ít nhất 1 dịch vụ
3. Chọn khách hàng (hoặc để trống cho khách vãng lai)
4. Nhập giảm giá (tùy chọn)
5. Nhấn nút **"THANH TOÁN"**

### Expected Results:
- ✅ Notification "Tạo hóa đơn thành công" xuất hiện
- ✅ Modal QR hiện ra tự động
- ✅ Hiển thị:
  - Mã QR từ VietQR (có thể quét bằng app ngân hàng)
  - Tên khách hàng
  - Số tiền thanh toán
  - Nội dung chuyển khoản (format: "THANH TOAN HD {id}")
- ✅ Nút "Tải PDF Hóa đơn" có màu xanh gradient

### Test Actions:
1. **Quét QR bằng app ngân hàng** → Kiểm tra số tiền và nội dung có đúng không
2. **Click "Tải PDF"** → File PDF được download với tên `HoaDon_{id}.pdf`
3. **Click backdrop hoặc nút X** → Modal đóng, form POS reset để tạo hóa đơn mới
4. **Tạo hóa đơn khác** → Modal QR mới hiện ra với thông tin khác

---

## Test Case 2: Xem QR từ Lịch sử Hóa đơn

### Steps:
1. Vào trang **Lịch sử Hóa đơn**
2. Tìm một hóa đơn đã tạo trong Test Case 1
3. Nhấn nút **"QR"** (màu xanh lá, có icon QrCode)

### Expected Results:
- ✅ Modal QR hiện ra với thông tin hóa đơn
- ✅ QR code giống như lúc tạo hóa đơn
- ✅ Có thể quét lại để thanh toán
- ✅ Nút "Tải PDF" vẫn hoạt động

---

## Test Case 3: Tải PDF trực tiếp từ History

### Steps:
1. Vào trang **Lịch sử Hóa đơn**
2. Nhấn nút **"PDF"** (màu cam, có icon FilePdf)

### Expected Results:
- ✅ File PDF download ngay lập tức (không cần mở modal)
- ✅ Tên file: `HoaDon_{id}.pdf`
- ✅ Mở PDF → Kiểm tra nội dung:
  - Thông tin khách hàng
  - Danh sách dịch vụ
  - Giảm giá
  - Tổng tiền
  - QR code (nếu có)

---

## Test Case 4: Xem Chi tiết Hóa đơn

### Steps:
1. Vào trang **Lịch sử Hóa đơn**
2. Nhấn nút **"Chi tiết"** (màu xanh dương, có icon EyeIcon)

### Expected Results:
- ✅ Modal chi tiết hóa đơn hiện ra (không phải modal QR)
- ✅ Hiển thị:
  - Thông tin khách hàng
  - Danh sách dịch vụ với giá
  - Revenue split cho từng nhân viên
  - Giảm giá và tổng tiền
- ✅ Nút "Đóng" ở cuối modal

---

## Test Case 5: Error Handling - QR không tải được

### Steps:
1. Disconnect internet hoặc chặn domain `img.vietqr.io`
2. Tạo hóa đơn hoặc xem QR từ history

### Expected Results:
- ✅ Modal vẫn hiện ra
- ✅ Vị trí QR code hiển thị SVG placeholder (hình vuông xám với icon)
- ✅ Không có crash hoặc lỗi console
- ✅ Thông tin khách hàng và số tiền vẫn hiển thị

---

## Test Case 6: Error Handling - Backend không trả về qrCodeUrl

### Steps:
1. Giả sử backend không trả về `qrCodeUrl` trong response
2. Vào History và nhấn nút "QR"

### Expected Results:
- ✅ Alert: "Mã QR không khả dụng cho hóa đơn này"
- ✅ Modal không hiện ra

---

## Test Case 7: Error Handling - PDF Download Failed

### Steps:
1. Backend tắt hoặc API /pdf trả về lỗi
2. Nhấn nút "PDF" từ History

### Expected Results:
- ✅ Alert: "Không thể tải PDF" hoặc message lỗi từ backend
- ✅ File không được download

---

## Test Case 8: Responsive - Mobile View

### Steps:
1. Resize browser width < 768px hoặc dùng DevTools Mobile mode
2. Tạo hóa đơn → Modal QR hiện ra

### Expected Results:
- ✅ Modal QR vừa màn hình mobile
- ✅ QR code không bị crop
- ✅ Các nút vẫn click được dễ dàng
- ✅ Text không bị overflow

---

## Test Case 9: Multiple Invoices Flow

### Steps:
1. Tạo 3 hóa đơn liên tiếp
2. Mỗi lần đóng modal QR và tạo hóa đơn mới
3. Vào History kiểm tra

### Expected Results:
- ✅ 3 hóa đơn có ID khác nhau
- ✅ Mỗi hóa đơn có QR riêng với nội dung chuyển khoản khác nhau
- ✅ Không có lỗi state conflict (modal QR hiển thị đúng hóa đơn)

---

## Test Case 10: Authentication - Token Expired

### Steps:
1. Xóa token trong localStorage hoặc để token hết hạn
2. Nhấn nút "PDF" từ History

### Expected Results:
- ✅ Backend trả về 401 Unauthorized
- ✅ Frontend hiển thị alert hoặc redirect về login
- ✅ Không crash application

---

## Performance Checklist

- [ ] Modal QR hiện ra < 500ms sau khi API trả về
- [ ] QR image load time < 2s (depends on VietQR API)
- [ ] PDF download start time < 1s
- [ ] No memory leaks khi đóng/mở modal nhiều lần
- [ ] No console errors hoặc warnings

---

## Browser Compatibility

Test trên các trình duyệt:
- [ ] Chrome/Edge (Desktop)
- [ ] Firefox (Desktop)
- [ ] Safari (Desktop - Mac)
- [ ] Chrome (Mobile - Android)
- [ ] Safari (Mobile - iOS)

---

## Common Issues & Solutions

### Issue 1: QR code không hiển thị
**Possible Causes:**
- Backend không trả về `qrCodeUrl`
- VietQR API down hoặc URL format sai
- CORS issue với img.vietqr.io

**Debug:**
```javascript
// Check trong console:
console.log(createdInvoice.qrCodeUrl);
// Expected: https://img.vietqr.io/image/...
```

### Issue 2: PDF không download
**Possible Causes:**
- Token không được gửi trong header
- Backend PDF endpoint không hoạt động
- Browser block popup/download

**Debug:**
```javascript
// Check network tab:
// Request Headers should have: Authorization: Bearer {token}
// Response Headers should have: Content-Type: application/pdf
```

### Issue 3: Modal không đóng khi click backdrop
**Solution:**
- Kiểm tra `onClick={onClose}` trên div backdrop
- Kiểm tra `stopPropagation()` trên inner div

### Issue 4: State conflict giữa Detail Modal và QR Modal
**Solution:**
- QR modal chỉ hiện khi: `!showDetailModal && selectedInvoice?.qrCodeUrl`
- Detail modal chỉ hiện khi: `showDetailModal && selectedInvoice`

---

## Test Data Examples

### Valid Invoice Response (with QR):
```json
{
  "success": true,
  "data": {
    "invoiceId": 11,
    "qrCodeUrl": "https://img.vietqr.io/image/MB-0000123456789-compact2.png?amount=200000&addInfo=THANH+TOAN+HD+11",
    "paymentContent": "THANH TOAN HD 11",
    "finalAmount": 200000,
    "customer": {
      "name": "Nguyễn Văn A",
      "phone": "0912345678"
    }
  }
}
```

### Valid Invoice Response (without Customer):
```json
{
  "success": true,
  "data": {
    "invoiceId": 12,
    "qrCodeUrl": "https://img.vietqr.io/...",
    "paymentContent": "THANH TOAN HD 12",
    "finalAmount": 150000,
    "customer": null
  }
}
```

---

## Final Checklist Before Deployment

- [ ] All 10 test cases passed
- [ ] No console errors
- [ ] Responsive on mobile
- [ ] PDF downloads correctly
- [ ] QR codes scannable
- [ ] Error messages user-friendly (Vietnamese)
- [ ] Code reviewed
- [ ] Backend API documented
- [ ] Environment variables set (`VITE_API_BASE_URL`)

---

**Test Completion Date:** _______________  
**Tested By:** _______________  
**Status:** [ ] Pass / [ ] Fail  
**Notes:** _______________

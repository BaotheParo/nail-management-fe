# 🎉 Toast Notification System - Setup Guide

## 📦 Bước 1: Cài đặt Dependencies

Chạy lệnh sau trong terminal:

```bash
npm install sonner lucide-react framer-motion @radix-ui/react-slot class-variance-authority clsx tailwind-merge
```

## ✅ Các package đã cài:

- **sonner** - Toast notification library
- **lucide-react** - Icon library (thay thế alert icons)
- **framer-motion** - Animation library  
- **@radix-ui/react-slot** - Utility cho component composition
- **class-variance-authority** - CSS variant management
- **clsx** + **tailwind-merge** - Tailwind class utilities

## 📁 Các file đã tạo:

```
src/
├── components/
│   └── ui/
│       ├── button.jsx       ✨ NEW - Shadcn button component
│       └── toast.jsx         ✨ NEW - Toast notification component
├── hooks/
│   └── useToast.js          ✨ NEW - Custom hook để dùng toast
└── lib/
    └── utils.js             ✨ NEW - Utility functions (cn helper)
```

## 🔧 Cập nhật đã thực hiện:

### InvoiceHistoryPage.jsx
- ✅ Thay thế tất cả `alert()` bằng toast notifications
- ✅ Thêm Toaster component
- ✅ Sử dụng useToast hook

**Trước:**
```javascript
alert('Lỗi khi xuất Excel: ' + error.message);
```

**Sau:**
```javascript
toast.error('Lỗi xuất Excel', error.message);
```

## 🎯 Cách sử dụng trong components khác:

### 1. Import hook:
```javascript
import Toaster from '../../../components/ui/toast';
import { useToast } from '../../../hooks/useToast';
```

### 2. Trong component:
```javascript
export default function MyComponent() {
  const toast = useToast();
  
  // ... code ...
  
  return (
    <div>
      {/* Your content */}
      
      {/* Thêm Toaster ở cuối */}
      <Toaster ref={toast.toasterRef} defaultPosition="top-right" />
    </div>
  );
}
```

### 3. Sử dụng toast:
```javascript
// Success
toast.success('Thành công!', 'Dữ liệu đã được lưu');

// Error
toast.error('Lỗi!', 'Không thể kết nối đến server');

// Warning
toast.warning('Cảnh báo', 'Bạn chưa điền đầy đủ thông tin');

// Info
toast.info('Thông báo', 'Hệ thống sẽ bảo trì sau 10 phút');

// Custom
toast.show({
  title: 'Custom Toast',
  message: 'Với các tùy chọn nâng cao',
  variant: 'success',
  duration: 5000,
  position: 'bottom-right',
  actions: {
    label: 'Hoàn tác',
    onClick: () => console.log('Undo clicked'),
  },
});
```

## 🎨 Toast Variants:

- ✅ **success** (màu xanh lá) - Thành công
- ❌ **error** (màu đỏ) - Lỗi
- ⚠️ **warning** (màu vàng) - Cảnh báo
- ℹ️ **default** (màu xám) - Thông tin

## 📍 Toast Positions:

- `top-left`
- `top-center`
- `top-right`
- `bottom-left`
- `bottom-center`
- `bottom-right`

## 🚀 Testing:

Sau khi cài đặt packages, thử các chức năng sau trong InvoiceHistoryPage:

1. ✅ Click "Xuất Excel" → Toast xanh "Xuất thành công"
2. ❌ Xem QR của invoice không có QR → Toast vàng "Không có mã QR"
3. ❌ Load invoice lỗi → Toast đỏ "Lỗi"

## 🎯 Next Steps:

Cập nhật các pages khác để thay thế alert():
- [ ] InvoicesPage.jsx (POS page)
- [ ] InvoiceQRModal.jsx
- [ ] DashboardPage.jsx
- [ ] Các CRUD pages khác

## 📸 Screenshots:

Success Toast:
```
┌────────────────────────────────────┐
│ ✓ Xuất thành công                  │
│   File Excel đã được tải xuống     │
│                              [×]    │
└────────────────────────────────────┘
```

Error Toast:
```
┌────────────────────────────────────┐
│ ⚠ Lỗi tải PDF                      │
│   Không thể tải file PDF           │
│                              [×]    │
└────────────────────────────────────┘
```

## 🐛 Troubleshooting:

### Lỗi: "Cannot find module 'sonner'"
→ Chạy lại `npm install`

### Toast không hiện
→ Kiểm tra `<Toaster ref={toast.toasterRef} />` đã thêm vào JSX chưa

### Icon không hiện
→ Kiểm tra `lucide-react` đã cài chưa

---

**Status:** ✅ Ready to use after `npm install`  
**Version:** 1.0.0  
**Date:** November 2025

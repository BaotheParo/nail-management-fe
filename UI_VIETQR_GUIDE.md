# 🎨 VietQR & PDF Integration - UI Visual Guide

## 📱 Component Overview

```
┌─────────────────────────────────────────────────────────────┐
│                    InvoiceQRModal                           │
│                 (Fixed Overlay - z-50)                      │
│                                                             │
│  ┌───────────────────────────────────────────────────┐    │
│  │  [×] Mã QR Thanh toán                             │    │
│  │                                                     │    │
│  │  ┌────────────────────────────────────┐           │    │
│  │  │  👤 Thông tin Khách hàng           │           │    │
│  │  │  Nguyễn Văn A                       │           │    │
│  │  │  📞 0912345678                      │           │    │
│  │  └────────────────────────────────────┘           │    │
│  │                                                     │    │
│  │  💰 Số tiền thanh toán                            │    │
│  │     200,000đ                                       │    │
│  │                                                     │    │
│  │  ┌─────────────────────┐                          │    │
│  │  │                     │                          │    │
│  │  │    [QR CODE IMAGE]  │                          │    │
│  │  │     (200x200px)     │                          │    │
│  │  │                     │                          │    │
│  │  └─────────────────────┘                          │    │
│  │                                                     │    │
│  │  📝 Nội dung: THANH TOAN HD 11                     │    │
│  │                                                     │    │
│  │  ┌─────────────────────────────────────┐          │    │
│  │  │  📄 Tải PDF Hóa đơn                │          │    │
│  │  └─────────────────────────────────────┘          │    │
│  │       (Blue Gradient Button)                      │    │
│  └───────────────────────────────────────────────────┘    │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

---

## 🖼️ InvoicesPage (POS) - User Flow

### Step 1: Initial State (Empty Cart)
```
┌───────────────────────────────────────────────────────────────┐
│  💰 Tạo Hóa đơn (POS)                                         │
│  Chọn dịch vụ, bẻ giá và thanh toán nhanh                    │
├───────────────────────────────────────────────────────────────┤
│                                                               │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐         │
│  │ Dịch vụ     │  │ Giỏ hàng    │  │ Thanh toán  │         │
│  │             │  │             │  │             │         │
│  │ [Gội đầu]   │  │ (Trống)     │  │ Tổng: 0đ    │         │
│  │ 50,000đ     │  │             │  │             │         │
│  │             │  │             │  │ [THANH TOÁN]│         │
│  │ [Cắt tóc]   │  │             │  │ (Disabled)  │         │
│  │ 100,000đ    │  │             │  │             │         │
│  └─────────────┘  └─────────────┘  └─────────────┘         │
└───────────────────────────────────────────────────────────────┘
```

### Step 2: After Adding Services
```
┌───────────────────────────────────────────────────────────────┐
│  💰 Tạo Hóa đơn (POS)                                         │
├───────────────────────────────────────────────────────────────┤
│                                                               │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐         │
│  │ Dịch vụ     │  │ Giỏ hàng    │  │ Thanh toán  │         │
│  │             │  │             │  │             │         │
│  │ [Gội đầu]   │  │ • Gội đầu   │  │ Khách hàng: │         │
│  │ 50,000đ     │  │   50,000đ   │  │ Nguyễn Văn A│         │
│  │             │  │ • Cắt tóc   │  │             │         │
│  │ [Cắt tóc]   │  │   100,000đ  │  │ Tổng:       │         │
│  │ 100,000đ    │  │             │  │ 150,000đ    │         │
│  │             │  │ Staff:      │  │             │         │
│  │ [Nhuộm]     │  │ • Lan: 75k  │  │ [THANH TOÁN]│         │
│  │ 300,000đ    │  │ • Hoa: 75k  │  │ (Active ✅) │         │
│  └─────────────┘  └─────────────┘  └─────────────┘         │
└───────────────────────────────────────────────────────────────┘
```

### Step 3: After Clicking "THANH TOÁN" → QR Modal Appears
```
┌───────────────────────────────────────────────────────────────┐
│  [Background Page Blurred]                                    │
│                                                               │
│       ┌────────────────────────────────────────┐             │
│       │  [×] Mã QR Thanh toán                  │             │
│       │                                         │             │
│       │  👤 Nguyễn Văn A  📞 0912345678         │             │
│       │                                         │             │
│       │  💰 Số tiền: 150,000đ                  │             │
│       │                                         │             │
│       │       ┌──────────────┐                 │             │
│       │       │              │                 │             │
│       │       │  █████████   │                 │             │
│       │       │  █ █ █ █ █   │ ← QR Scannable  │             │
│       │       │  █████████   │                 │             │
│       │       │              │                 │             │
│       │       └──────────────┘                 │             │
│       │                                         │             │
│       │  📝 THANH TOAN HD 11                    │             │
│       │                                         │             │
│       │  ┌──────────────────────────────┐      │             │
│       │  │  📄 Tải PDF Hóa đơn          │      │             │
│       │  └──────────────────────────────┘      │             │
│       └────────────────────────────────────────┘             │
└───────────────────────────────────────────────────────────────┘
```

---

## 📋 InvoiceHistoryPage - Table View

```
┌──────────────────────────────────────────────────────────────────────────┐
│  📋 Lịch sử Hóa đơn                                                      │
│  Quản lý và tra cứu hóa đơn                                              │
├──────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  🔍 [Search: Tìm theo khách hàng, số điện thoại...]                     │
│                                                                          │
│  📅 Từ: [__/__/____]  Đến: [__/__/____]  [🔍 Tìm kiếm]                │
│                                                                          │
├──────┬────────────┬──────────────────┬───────────┬──────────┬──────────┤
│  #   │  Ngày      │  Khách hàng      │  Giảm giá │  Tổng    │ Thao tác │
├──────┼────────────┼──────────────────┼───────────┼──────────┼──────────┤
│  #15 │ 20/01/2024 │ Nguyễn Văn A     │   -20,000 │ 180,000đ │          │
│      │ 14:30      │ 0912345678       │           │          │          │
│      │            │                  │           │          │ [Chi tiết]│
│      │            │                  │           │          │ [  QR   ] │
│      │            │                  │           │          │ [  PDF  ] │
├──────┼────────────┼──────────────────┼───────────┼──────────┼──────────┤
│  #14 │ 20/01/2024 │ Trần Thị B       │         - │ 250,000đ │          │
│      │ 10:15      │ 0987654321       │           │          │          │
│      │            │                  │           │          │ [Chi tiết]│
│      │            │                  │           │          │ [  QR   ] │
│      │            │                  │           │          │ [  PDF  ] │
├──────┼────────────┼──────────────────┼───────────┼──────────┼──────────┤
│  #13 │ 19/01/2024 │ Khách vãng lai   │         - │ 100,000đ │          │
│      │ 16:45      │                  │           │          │          │
│      │            │                  │           │          │ [Chi tiết]│
│      │            │                  │           │          │ [  QR   ] │
│      │            │                  │           │          │ [  PDF  ] │
└──────┴────────────┴──────────────────┴───────────┴──────────┴──────────┘

         [← Trước]  [1] [2] [3] [4] [5]  [Sau →]
```

### Button Styles in Actions Column:
```
┌─────────────────────────────────────────────┐
│  [Chi tiết] - Blue Gradient                 │
│  from-blue-400 to-purple-400                │
│                                             │
│  [  QR   ] - Green Gradient                 │
│  from-green-400 to-teal-400                 │
│                                             │
│  [  PDF  ] - Orange Gradient                │
│  from-orange-400 to-red-400                 │
└─────────────────────────────────────────────┘
```

---

## 🎯 Click Actions Visual Flow

### Action 1: Click "Chi tiết" (Detail Button)
```
[Chi tiết] Click
      ↓
┌─────────────────────────────────────────┐
│  Chi tiết Hóa đơn #15                   │
│  20/01/2024 14:30                       │
├─────────────────────────────────────────┤
│  👤 Khách hàng: Nguyễn Văn A            │
│     📞 0912345678                        │
│                                         │
│  📋 Dịch vụ:                            │
│    1. Gội đầu - 50,000đ                 │
│       Staff: Lan (25k), Hoa (25k)       │
│                                         │
│    2. Cắt tóc - 100,000đ                │
│       Staff: Lan (100k)                 │
│                                         │
│  💰 Tổng: 150,000đ                      │
│  🎁 Giảm: -20,000đ                      │
│  ✅ Thanh toán: 130,000đ                │
│                                         │
│  [Đóng]                                 │
└─────────────────────────────────────────┘
```

### Action 2: Click "QR" (QR Button)
```
[QR] Click
   ↓
Fetch invoice from API (/api/invoices/15)
   ↓
┌─────────────────────────────────────────┐
│  Mã QR Thanh toán                       │
│                                         │
│  👤 Nguyễn Văn A  📞 0912345678         │
│                                         │
│  💰 130,000đ                            │
│                                         │
│       ┌──────────────┐                 │
│       │  QR CODE     │                 │
│       │  (VietQR)    │                 │
│       └──────────────┘                 │
│                                         │
│  📝 THANH TOAN HD 15                    │
│                                         │
│  [📄 Tải PDF Hóa đơn]                  │
└─────────────────────────────────────────┘
```

### Action 3: Click "PDF" (Download Button)
```
[PDF] Click
   ↓
Fetch /api/invoices/15/pdf
   ↓
Browser Download Starts
   ↓
📥 "HoaDon_15.pdf" Downloaded
   ↓
User can open PDF:

┌────────────────────────────────┐
│  Hóa đơn Tiệm Nail XYZ         │
│  ───────────────────────────── │
│  Mã HĐ: #15                    │
│  Ngày: 20/01/2024 14:30        │
│                                │
│  Khách hàng: Nguyễn Văn A      │
│  SĐT: 0912345678               │
│                                │
│  Dịch vụ:                      │
│  • Gội đầu      50,000đ        │
│  • Cắt tóc     100,000đ        │
│                                │
│  Tổng cộng:    150,000đ        │
│  Giảm giá:     -20,000đ        │
│  ──────────────────────        │
│  Thanh toán:   130,000đ        │
│                                │
│  [QR Code Image]               │
│                                │
│  Cảm ơn quý khách!             │
└────────────────────────────────┘
```

---

## 📱 Mobile Responsive Views

### Mobile - QR Modal (Width < 768px)
```
┌──────────────────────┐
│  [×] Mã QR Thanh toán │
│                       │
│  👤 Nguyễn Văn A      │
│  📞 0912345678        │
│                       │
│  💰 130,000đ          │
│                       │
│  ┌────────────────┐  │
│  │                │  │
│  │   QR CODE      │  │
│  │   (Full Width) │  │
│  │                │  │
│  └────────────────┘  │
│                       │
│  📝 THANH TOAN HD 15  │
│                       │
│  ┌──────────────────┐ │
│  │ 📄 Tải PDF       │ │
│  └──────────────────┘ │
│                       │
└──────────────────────┘
```

### Mobile - History Actions (Stacked)
```
┌─────────────────────────┐
│  #15 │ 20/01 │ Nguyễn A │
│      │ 14:30 │ 180,000đ │
│  ┌───────────────────┐  │
│  │ [Chi tiết]        │  │
│  ├───────────────────┤  │
│  │ [QR]              │  │
│  ├───────────────────┤  │
│  │ [PDF]             │  │
│  └───────────────────┘  │
└─────────────────────────┘
```

---

## 🎨 Color Palette

### Buttons:
```css
/* Detail Button */
background: linear-gradient(to right, #60a5fa, #a78bfa);
hover: linear-gradient(to right, #3b82f6, #8b5cf6);

/* QR Button */
background: linear-gradient(to right, #4ade80, #2dd4bf);
hover: linear-gradient(to right, #22c55e, #14b8a6);

/* PDF Button */
background: linear-gradient(to right, #fb923c, #f87171);
hover: linear-gradient(to right, #f97316, #ef4444);

/* Download PDF Button (in Modal) */
background: linear-gradient(to right, #3b82f6, #8b5cf6);
hover: linear-gradient(to right, #2563eb, #7c3aed);
```

### Modal:
```css
/* Backdrop */
background: rgba(0, 0, 0, 0.5);
backdrop-filter: blur(4px);

/* Modal Container */
background: white;
border-radius: 1.5rem;
box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);

/* Customer Info Card */
background: linear-gradient(135deg, #dbeafe, #e0e7ff);
border: 2px solid #93c5fd;
```

---

## 🔄 State Flow Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                     User Journey States                         │
└─────────────────────────────────────────────────────────────────┘

POS Page:
  [Initial] → [Adding Services] → [Submit Payment]
                                         ↓
                           API: POST /api/invoices
                                         ↓
                           Response: { qrCodeUrl, ... }
                                         ↓
                           setCreatedInvoice(response.data)
                                         ↓
                           [Modal QR Open]
                                         ↓
                 ┌───────────────────────┴────────────────────┐
                 ↓                                            ↓
         [Download PDF]                              [Close Modal]
                 ↓                                            ↓
         PDF Downloaded                         [Reset Form - Ready for Next]

History Page:
  [View List] → [Click Action Button]
                        ↓
         ┌──────────────┼──────────────┐
         ↓              ↓              ↓
    [Chi tiết]       [QR]          [PDF]
         ↓              ↓              ↓
  Detail Modal   QR Modal      Direct Download
         ↓              ↓              ↓
    [Close]        [Close]         ✓ Done
         ↓              ↓
  Back to List   Back to List
```

---

## 📐 Component Dimensions

### InvoiceQRModal:
- **Width:** max-w-xl (640px)
- **QR Image:** 200x200px
- **Padding:** p-8 (2rem)
- **Border Radius:** rounded-2xl (1rem)
- **Z-Index:** z-50

### Buttons:
- **Detail:** px-3 py-2 (12px 8px)
- **QR:** px-3 py-2
- **PDF:** px-3 py-2
- **Download PDF (Modal):** w-full py-4

### Icons:
- **Table Actions:** size={16} (16x16px)
- **Modal Header:** size={28} (28x28px)
- **Customer Info:** size={20} (20x20px)

---

## ✨ Animations

```css
/* Modal Slide Up */
@keyframes slide-up {
  from {
    transform: translateY(20px);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}

/* Button Hover */
transition: all 0.2s ease-in-out;
hover:shadow-lg
hover:scale-105

/* QR Image Load */
opacity: 0 → 1 (fade in when loaded)
```

---

## 🧩 Component Hierarchy

```
InvoicesPage
├── Notification
├── 3-Column Layout
│   ├── ServiceColumn
│   ├── CartColumn
│   └── PaymentColumn
│       └── Submit Button → triggers modal
└── InvoiceQRModal ← NEW (conditional render)
    ├── Backdrop (onClick: close)
    ├── Modal Container
    │   ├── Header with Close Button
    │   ├── Customer Info Card
    │   ├── Amount Display
    │   ├── QR Code Image
    │   ├── Payment Content Text
    │   └── Download PDF Button
    └── (Portal: fixed position)

InvoiceHistoryPage
├── Search Filters
├── Invoice Table
│   └── Actions Column ← UPDATED
│       ├── Detail Button
│       ├── QR Button ← NEW
│       └── PDF Button ← NEW
├── Pagination
├── InvoiceDetailModal (existing)
└── InvoiceQRModal ← NEW (conditional render)
```

---

**Last Updated:** January 2024  
**UI Framework:** TailwindCSS  
**Icons:** Phosphor Icons  
**Font:** Montserrat

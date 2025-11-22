# 🔧 Debug Guide - Service Module

## ✅ Đã Fix

### 1. Layout Issue - Missing Outlet
**Vấn đề**: NailSalonLayout không render child routes  
**Fix**: Đã thêm `<Outlet />` từ react-router-dom thay vì `{children}`

```jsx
// Before ❌
export default function NailSalonLayout({ children }) {
  return (
    <main>{children}</main>
  );
}

// After ✅
import { Outlet } from 'react-router-dom';

export default function NailSalonLayout() {
  return (
    <main>
      <Outlet />
    </main>
  );
}
```

### 2. API Proxy Configuration
**Vấn đề**: Vite proxy đang trỏ đến production server  
**Fix**: Đã đổi về `localhost:8080`

```javascript
// vite.config.js
proxy: {
  '/api': {
    target: 'http://localhost:8080', // ✅ Local backend
    changeOrigin: true,
    secure: false,
  }
}
```

## 🚀 Cách Test Lại

### Bước 1: Restart Dev Server (BẮT BUỘC)
Vì đã thay đổi `vite.config.js`, cần restart:

```powershell
# Dừng server hiện tại (Ctrl+C)
# Sau đó chạy lại:
npm run dev
```

### Bước 2: Kiểm tra Backend
Mở PowerShell mới và test:

```powershell
Invoke-RestMethod -Uri "http://localhost:8080/api/service-items?page=0&size=10" -Method Get
```

**Kết quả mong đợi**:
```json
{
  "success": true,
  "message": "...",
  "data": [...],
  "pagination": {...}
}
```

**Nếu lỗi**:
- ❌ "Cannot connect" → Backend chưa chạy
- ❌ 404 → Endpoint không đúng

### Bước 3: Mở Browser
```
http://localhost:5173/
```

Bạn sẽ thấy:
1. **Sidebar bên trái** - Logo "Nail Salon" + menu items
2. **Main content bên phải** - Trang Services với:
   - Search box
   - Category filter
   - Sort dropdown
   - Button "Tạo mới" (pink-purple)
   - Table với data
   - Pagination

## 🐛 Nếu vẫn không hiển thị gì

### Check 1: Browser Console
Mở F12 → Console tab, xem có lỗi gì:

**Lỗi thường gặp**:

#### A. Lỗi import module
```
Failed to load module "..." 
```
**Fix**: Kiểm tra file có tồn tại không

#### B. Network error
```
GET http://localhost:5173/api/service-items 404 (Not Found)
```
**Nguyên nhân**: Backend chưa chạy hoặc proxy config sai  
**Fix**: 
1. Start backend: `java -jar backend.jar` (hoặc command của bạn)
2. Test trực tiếp: `curl http://localhost:8080/api/service-items`

#### C. CORS error
```
Access to fetch at 'http://localhost:8080/api/...' from origin 'http://localhost:5173' has been blocked by CORS policy
```
**Nguyên nhân**: Backend chưa config CORS  
**Fix**: Thêm CORS config trong Spring Boot:

```java
@Configuration
public class WebConfig {
    @Bean
    public WebMvcConfigurer corsConfigurer() {
        return new WebMvcConfigurer() {
            @Override
            public void addCorsMappings(CorsRegistry registry) {
                registry.addMapping("/api/**")
                    .allowedOrigins("http://localhost:5173")
                    .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS")
                    .allowedHeaders("*")
                    .allowCredentials(true);
            }
        };
    }
}
```

### Check 2: Network Tab
F12 → Network tab → Reload page

Xem request đến `/api/service-items`:
- ✅ Status 200 → OK, có data
- ❌ Status 404 → Endpoint sai
- ❌ Status 500 → Backend lỗi
- ❌ (failed) → Backend chưa chạy

### Check 3: React DevTools
Nếu cài React DevTools extension:
- Check component tree có `ServicesPage` không
- Check props/state của ServicesPage:
  - `loading` = false
  - `services` = array có data
  - `error` = null

## 🔍 Debug Step by Step

### 1. Kiểm tra Layout render
Thêm console.log vào `NailSalonLayout.jsx`:

```jsx
export default function NailSalonLayout() {
  console.log("✅ NailSalonLayout rendered");
  return (
    // ...
  );
}
```

**Mở Console** → Phải thấy "✅ NailSalonLayout rendered"

### 2. Kiểm tra ServicesPage render
Thêm vào `ServicesPage.jsx`:

```jsx
export default function ServicesPage() {
  console.log("✅ ServicesPage rendered");
  console.log("Loading:", loading);
  console.log("Services:", services);
  console.log("Error:", error);
  
  // ... rest of code
}
```

**Mở Console** → Phải thấy:
- "✅ ServicesPage rendered"
- Loading: true → false
- Services: []  hoặc [data...]
- Error: null

### 3. Kiểm tra API call
Thêm log vào `serviceAPI.js`:

```javascript
export default {
  getAll: async (params) => {
    console.log("📡 API call getAll with params:", params);
    const response = await axios.get('/service-items', { params });
    console.log("📥 API response:", response);
    return response;
  },
  // ...
}
```

**Mở Console** → Phải thấy:
- "📡 API call getAll with params: {page: '0', size: '10', ...}"
- "📥 API response: {success: true, data: [...], ...}"

## 🎯 Quick Fix Commands

### Nếu cần xóa cache và restart sạch:

```powershell
# Xóa node_modules và reinstall
rm -Recurse -Force node_modules
npm install

# Xóa cache của Vite
rm -Recurse -Force .vite

# Restart dev server
npm run dev
```

## 📊 Expected Flow

```
1. Browser load http://localhost:5173/
   ↓
2. AppRouter → Router → "/" route
   ↓
3. Render NailSalonLayout (sidebar + <Outlet />)
   ↓
4. Outlet renders "/services" route (redirect from "/")
   ↓
5. ServicesPage loads
   ↓
6. useEffect runs → fetchServices()
   ↓
7. serviceAPI.getAll() calls axios
   ↓
8. axios → /api/service-items (proxied to http://localhost:8080/api/service-items)
   ↓
9. Backend responds with data
   ↓
10. setState(services) → re-render table
```

**Nếu stuck ở bước nào**, check console log của bước đó!

## 🆘 Last Resort

Nếu vẫn không được, gửi cho tôi:

1. **Browser Console log** (F12 → Console → copy all)
2. **Network tab** (F12 → Network → filter "service-items" → copy request/response)
3. **Backend log** (nếu có)

Hoặc chụp màn hình browser với F12 mở!

## ✅ Success Indicators

Khi mọi thứ hoạt động đúng, bạn sẽ thấy:

1. ✅ Sidebar hiển thị với logo + menu
2. ✅ Main content hiển thị search box + table
3. ✅ Console không có lỗi đỏ
4. ✅ Network tab có request thành công đến /api/service-items
5. ✅ Table hiển thị data từ backend (hoặc "Không tìm thấy dịch vụ nào" nếu data trống)

---

**Last Updated**: November 17, 2025  
**Status**: Fixed layout + proxy issues

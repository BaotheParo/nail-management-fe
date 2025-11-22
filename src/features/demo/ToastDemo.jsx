import Toaster from '../../../components/ui/toast';
import { useToast } from '../../../hooks/useToast';

export default function ToastDemo() {
  const toast = useToast();

  return (
    <div className="p-8 bg-gradient-to-br from-rose-50 via-purple-50 to-sky-50 min-h-screen">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-800 mb-8" style={{ fontFamily: 'Montserrat, sans-serif' }}>
          🎉 Toast Notification Demo
        </h1>

        <div className="space-y-8">
          {/* Toast Variants */}
          <section className="bg-white rounded-2xl shadow-xl p-6">
            <h2 className="text-xl font-semibold mb-4 text-gray-800" style={{ fontFamily: 'Montserrat, sans-serif' }}>
              Toast Variants
            </h2>
            <div className="flex flex-wrap gap-3">
              <button
                onClick={() => toast.success('Thành công!', 'Dữ liệu đã được lưu thành công')}
                className="px-6 py-3 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
                style={{ fontFamily: 'Montserrat, sans-serif' }}
              >
                ✓ Success Toast
              </button>
              <button
                onClick={() => toast.error('Lỗi!', 'Không thể kết nối đến server')}
                className="px-6 py-3 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
                style={{ fontFamily: 'Montserrat, sans-serif' }}
              >
                ✗ Error Toast
              </button>
              <button
                onClick={() => toast.warning('Cảnh báo', 'Bạn chưa điền đầy đủ thông tin')}
                className="px-6 py-3 bg-amber-500 text-white rounded-lg hover:bg-amber-600 transition-colors"
                style={{ fontFamily: 'Montserrat, sans-serif' }}
              >
                ⚠ Warning Toast
              </button>
              <button
                onClick={() => toast.info('Thông báo', 'Hệ thống sẽ bảo trì sau 10 phút')}
                className="px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                style={{ fontFamily: 'Montserrat, sans-serif' }}
              >
                ℹ Info Toast
              </button>
            </div>
          </section>

          {/* Toast Positions */}
          <section className="bg-white rounded-2xl shadow-xl p-6">
            <h2 className="text-xl font-semibold mb-4 text-gray-800" style={{ fontFamily: 'Montserrat, sans-serif' }}>
              Toast Positions
            </h2>
            <div className="grid grid-cols-3 gap-3">
              {['top-left', 'top-center', 'top-right', 'bottom-left', 'bottom-center', 'bottom-right'].map((pos) => (
                <button
                  key={pos}
                  onClick={() =>
                    toast.show({
                      title: pos.toUpperCase(),
                      message: `Toast hiển thị ở ${pos}`,
                      variant: 'default',
                      position: pos,
                    })
                  }
                  className="px-4 py-3 bg-purple-100 text-purple-700 rounded-lg hover:bg-purple-200 transition-colors text-sm"
                  style={{ fontFamily: 'Montserrat, sans-serif' }}
                >
                  {pos}
                </button>
              ))}
            </div>
          </section>

          {/* Toast với Actions */}
          <section className="bg-white rounded-2xl shadow-xl p-6">
            <h2 className="text-xl font-semibold mb-4 text-gray-800" style={{ fontFamily: 'Montserrat, sans-serif' }}>
              Toast với Action Button
            </h2>
            <button
              onClick={() =>
                toast.show({
                  title: 'Xóa thành công',
                  message: 'Hóa đơn đã được xóa',
                  variant: 'success',
                  duration: 5000,
                  actions: {
                    label: 'Hoàn tác',
                    onClick: () => {
                      console.log('Undo clicked');
                      toast.info('Hoàn tác', 'Đã khôi phục hóa đơn');
                    },
                  },
                })
              }
              className="px-6 py-3 bg-gradient-to-r from-emerald-300 to-teal-300 text-gray-800 font-medium rounded-lg hover:from-emerald-400 hover:to-teal-400 transition-all shadow-md"
              style={{ fontFamily: 'Montserrat, sans-serif' }}
            >
              Xóa với nút Hoàn tác
            </button>
          </section>

          {/* Real-world Example */}
          <section className="bg-white rounded-2xl shadow-xl p-6">
            <h2 className="text-xl font-semibold mb-4 text-gray-800" style={{ fontFamily: 'Montserrat, sans-serif' }}>
              Ví dụ thực tế: Xuất Excel
            </h2>
            <button
              onClick={async () => {
                toast.info('Đang xử lý', 'Vui lòng chờ trong giây lát...');
                
                // Simulate API call
                await new Promise((resolve) => setTimeout(resolve, 2000));
                
                toast.success('Xuất thành công!', 'File Excel đã được tải xuống', {
                  duration: 5000,
                  actions: {
                    label: 'Mở file',
                    onClick: () => console.log('Opening file...'),
                  },
                });
              }}
              className="px-6 py-3 bg-gradient-to-r from-indigo-300 to-purple-300 text-gray-800 font-medium rounded-lg hover:from-indigo-400 hover:to-purple-400 transition-all shadow-md"
              style={{ fontFamily: 'Montserrat, sans-serif' }}
            >
              📊 Simulate Excel Export
            </button>
          </section>
        </div>
      </div>

      {/* Toast Container */}
      <Toaster ref={toast.toasterRef} defaultPosition="top-right" />
    </div>
  );
}

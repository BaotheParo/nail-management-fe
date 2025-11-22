import React from 'react';
import { XIcon, QrCodeIcon, DownloadIcon } from '@phosphor-icons/react';

export default function InvoiceQRModal({ invoice, onClose }) {
  if (!invoice) return null;

  const handleDownloadPDF = () => {
    try {
      const apiUrl = `${import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080'}/api/invoices/${invoice.invoiceId}/pdf`;
      
      console.log('📄 Downloading PDF for invoice:', invoice.invoiceId);
      console.log('🔗 PDF URL:', apiUrl);
      
      // Tạo thẻ <a> để tải trực tiếp (tương thích với IDM)
      const a = document.createElement('a');
      a.href = apiUrl;
      a.download = `HoaDon_${invoice.invoiceId}.pdf`;
      a.target = '_blank'; // Mở tab mới nếu không tải được
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      
      console.log('✅ PDF download triggered');
    } catch (error) {
      console.error('❌ Error downloading PDF:', error);
      alert('Lỗi khi tải PDF: ' + error.message);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2" style={{ fontFamily: 'Montserrat, sans-serif' }}>
            <QrCodeIcon size={24} className="text-purple-600" weight="fill" />
            Thanh toán Hóa đơn #{invoice.invoiceId}
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <XIcon size={24} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Customer Info */}
          <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl p-4">
            <p className="text-sm text-gray-600 mb-1" style={{ fontFamily: 'Montserrat, sans-serif' }}>
              Khách hàng
            </p>
            <p className="text-lg font-bold text-gray-800" style={{ fontFamily: 'Montserrat, sans-serif' }}>
              {invoice.customer?.name || 'N/A'}
            </p>
            <p className="text-sm text-gray-600" style={{ fontFamily: 'Montserrat, sans-serif' }}>
              {invoice.customer?.phone || 'N/A'}
            </p>
          </div>

          {/* Amount */}
          <div className="text-center">
            <p className="text-sm text-gray-600 mb-2" style={{ fontFamily: 'Montserrat, sans-serif' }}>
              Tổng thanh toán
            </p>
            <p className="text-4xl font-bold text-green-600" style={{ fontFamily: 'Montserrat, sans-serif' }}>
              {(invoice.finalAmount || 0).toLocaleString()}đ
            </p>
          </div>

          {/* QR Code */}
          {invoice.qrCodeUrl && (
            <div className="flex flex-col items-center">
              <p className="text-sm text-gray-600 mb-3" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                Quét mã QR để chuyển khoản
              </p>
              <div className="bg-white p-4 rounded-xl border-2 border-purple-200 shadow-lg">
                <img 
                  src={invoice.qrCodeUrl} 
                  alt="VietQR Code" 
                  className="w-64 h-64 object-contain"
                  onError={(e) => {
                    e.target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgZmlsbD0iI2YzZjRmNiIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBmb250LXNpemU9IjE0IiBmaWxsPSIjOWNhM2FmIiBmb250LWZhbWlseT0iQXJpYWwiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuM2VtIj5RUiBDb2RlPC90ZXh0Pjwvc3ZnPg==';
                  }}
                />
              </div>
              {invoice.paymentContent && (
                <p className="text-xs text-gray-500 mt-2 text-center" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                  Nội dung: <span className="font-medium text-gray-700">{invoice.paymentContent}</span>
                </p>
              )}
            </div>
          )}

          {/* Actions */}
          <div className="space-y-3">
            <button
              onClick={handleDownloadPDF}
              className="w-full py-3 bg-gradient-to-r from-amber-200 to-orange-200 text-gray-800 font-bold rounded-xl hover:from-amber-300 hover:to-orange-300 transition-all shadow-md flex items-center justify-center gap-2"
              style={{ fontFamily: 'Montserrat, sans-serif' }}
            >
              <DownloadIcon size={20} />
              Tải hóa đơn PDF
            </button>
            
            <button
              onClick={onClose}
              className="w-full py-3 bg-gray-100 text-gray-700 font-medium rounded-xl hover:bg-gray-200 transition-all"
              style={{ fontFamily: 'Montserrat, sans-serif' }}
            >
              Đóng
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

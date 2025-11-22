import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  MagnifyingGlassIcon,
  CalendarIcon,
  UserIcon,
  ReceiptIcon,
  XCircleIcon,
  EyeIcon,
  FunnelIcon,
  PlusCircleIcon,
  QrCode,
  FilePdf,
  FileXls,
  Lightning,
} from '@phosphor-icons/react';
import invoiceAPI from '../../../api/invoiceAPI';
import customerAPI from '../../../api/customerAPI';
import staffAPI from '../../../api/staffAPI';
import Loader from '../../../components/Loader';
import InvoiceQRModal from '../components/InvoiceQRModal';
import Toaster from '../../../components/ui/toast';
import { useToast } from '../../../hooks/useToast';

export default function InvoiceHistoryPage() {
  const navigate = useNavigate();
  const toast = useToast();
  
  // Data states
  const [invoices, setInvoices] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filter states
  const [filters, setFilters] = useState({
    customerId: '',
    staffId: '',
    startDate: '',
    endDate: '',
  });

  // Pagination states
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const pageSize = 10;

  // UI states
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showFilters, setShowFilters] = useState(true);
  const [exporting, setExporting] = useState(false);

  // Load customers and staff for filters
  useEffect(() => {
    const loadFilterData = async () => {
      try {
        const [customersRes, staffRes] = await Promise.all([
          customerAPI.getAll({ page: '0', size: '100' }),
          staffAPI.getAll(),
        ]);

        if (customersRes.success) {
          setCustomers(customersRes.data || []);
        }
        if (staffRes.success) {
          setStaff(staffRes.data || []);
        }
      } catch (err) {
        console.error('Error loading filter data:', err);
      }
    };

    loadFilterData();
  }, []);

  // Fetch invoices
  const fetchInvoices = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = {
        page: currentPage.toString(),
        size: pageSize.toString(),
        sort: 'createdAt,desc',
      };

      // Add filters if set
      if (filters.customerId) params.customerId = filters.customerId;
      if (filters.staffId) params.staffId = filters.staffId;
      if (filters.startDate) params.startDate = filters.startDate;
      if (filters.endDate) params.endDate = filters.endDate;

      console.log('Fetching invoices with params:', params);
      const response = await invoiceAPI.getAll(params);
      console.log('Invoices response:', response);

      if (response.success) {
        setInvoices(response.data || []);
        if (response.pagination) {
          setTotalPages(response.pagination.totalPages);
          setTotalElements(response.pagination.totalElements);
        }
      }
    } catch (err) {
      console.error('Error fetching invoices:', err);
      setError(err.response?.data?.message || 'Không thể tải danh sách hóa đơn');
    } finally {
      setLoading(false);
    }
  }, [currentPage, filters]);

  useEffect(() => {
    fetchInvoices();
  }, [fetchInvoices]);

  // View invoice detail
  const handleViewDetail = async (invoiceId) => {
    try {
      const response = await invoiceAPI.getById(invoiceId);
      if (response.success) {
        setSelectedInvoice(response.data);
        setShowDetailModal(true);
      }
    } catch (err) {
      if (err.response?.status === 404) {
        toast.error('Không tìm thấy', 'Không tìm thấy hóa đơn bạn yêu cầu');
      } else {
        toast.error('Lỗi', err.response?.data?.message || 'Có lỗi xảy ra');
      }
    }
  };

  // View QR Code
  const handleViewQR = async (invoiceId) => {
    try {
      const response = await invoiceAPI.getById(invoiceId);
      if (response.success && response.data.qrCodeUrl) {
        setSelectedInvoice(response.data);
      } else {
        toast.warning('Không có mã QR', 'Mã QR không khả dụng cho hóa đơn này');
      }
    } catch (err) {
      toast.error('Lỗi', err.response?.data?.message || 'Không thể tải mã QR');
    }
  };

  // Download PDF
  const handleDownloadPDF = (invoiceId) => {
    try {
      const apiUrl = `${import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080'}/api/invoices/${invoiceId}/pdf`;
      
      console.log('📄 Downloading PDF for invoice:', invoiceId);
      console.log('🔗 PDF URL:', apiUrl);
      
      // Tạo thẻ <a> để tải trực tiếp (tương thích với IDM)
      const a = document.createElement('a');
      a.href = apiUrl;
      a.download = `HoaDon_${invoiceId}.pdf`;
      a.target = '_blank'; // Mở tab mới nếu không tải được
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      
      console.log('✅ PDF download triggered');
    } catch (err) {
      console.error('❌ Error downloading PDF:', err);
      toast.error('Lỗi tải PDF', err.message || 'Không thể tải file PDF');
    }
  };

  // Export Excel
  const handleExportExcel = () => {
    // Kiểm tra đã chọn khoảng thời gian chưa
    if (!filters.startDate || !filters.endDate) {
      toast.warning(
        'Chưa chọn khoảng thời gian',
        'Vui lòng chọn Lọc nhanh hoặc nhập Từ ngày & Đến ngày trước khi xuất Excel'
      );
      return;
    }

    try {
      setExporting(true);
      
      const params = new URLSearchParams();
      if (filters.startDate) params.append('startDate', filters.startDate);
      if (filters.endDate) params.append('endDate', filters.endDate);
      
      const apiUrl = `${import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080'}/api/export/invoices${params.toString() ? '?' + params.toString() : ''}`;
      
      console.log('📊 Exporting Excel from:', apiUrl);
      
      // Tạo thẻ <a> để tải trực tiếp (tương thích với IDM)
      const a = document.createElement('a');
      a.href = apiUrl;
      
      const fileName = filters.startDate && filters.endDate 
        ? `BaoCao_${filters.startDate}_${filters.endDate}.xlsx`
        : `BaoCao_ToanBo_${new Date().toISOString().split('T')[0]}.xlsx`;
      
      a.download = fileName;
      a.target = '_blank'; // Mở tab mới nếu không tải được
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      
      console.log('✅ Excel export triggered');
      
      // Tắt loading sau 1 giây (vì tải trực tiếp không có callback)
      setTimeout(() => {
        setExporting(false);
        toast.success('Xuất thành công', 'File Excel đã được tải xuống');
      }, 1000);
    } catch (error) {
      console.error('❌ Error exporting Excel:', error);
      toast.error('Lỗi xuất Excel', error.message || 'Không thể xuất file Excel');
      setExporting(false);
    }
  };

  // Quick Filters
  const handleQuickFilter = (type) => {
    const today = new Date();
    let startDate = '';
    let endDate = today.toISOString().split('T')[0];
    
    switch(type) {
      case 'today': {
        startDate = endDate;
        break;
      }
      case 'week': {
        const weekAgo = new Date(today);
        weekAgo.setDate(today.getDate() - 7);
        startDate = weekAgo.toISOString().split('T')[0];
        break;
      }
      case 'month': {
        const monthAgo = new Date(today);
        monthAgo.setMonth(today.getMonth() - 1);
        startDate = monthAgo.toISOString().split('T')[0];
        break;
      }
      default: {
        startDate = '';
        endDate = '';
      }
    }
    
    setFilters({ ...filters, startDate, endDate });
    setCurrentPage(0);
  };

  // Apply filters
  const handleApplyFilters = () => {
    setCurrentPage(0);
    fetchInvoices();
  };

  // Clear filters
  const handleClearFilters = () => {
    setFilters({
      customerId: '',
      staffId: '',
      startDate: '',
      endDate: '',
    });
    setCurrentPage(0);
  };

  return (
    <div className="p-8 bg-gradient-to-br from-rose-50 via-purple-50 to-sky-50 min-h-screen">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-800 mb-2" style={{ fontFamily: 'Montserrat, sans-serif' }}>
              📋 Lịch sử Hóa đơn
            </h1>
            <p className="text-gray-600" style={{ fontFamily: 'Montserrat, sans-serif' }}>
              Quản lý và tra cứu hóa đơn
            </p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={handleExportExcel}
              disabled={exporting}
              className="px-6 py-3 bg-gradient-to-r from-emerald-300 to-teal-300 text-gray-800 rounded-xl hover:from-emerald-400 hover:to-teal-400 transition-all shadow-md flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed font-medium"
              style={{ fontFamily: 'Montserrat, sans-serif' }}
            >
              {exporting ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Đang xuất...
                </>
              ) : (
                <>
                  <FileXls size={24} weight="fill" />
                  Xuất Excel
                </>
              )}
            </button>
            <button
              onClick={() => navigate('/invoices')}
              className="px-6 py-3 bg-gradient-to-r from-purple-300 to-pink-300 text-gray-800 rounded-xl hover:from-purple-400 hover:to-pink-400 transition-all shadow-md flex items-center gap-2 font-medium"
              style={{ fontFamily: 'Montserrat, sans-serif' }}
            >
              <PlusCircleIcon size={24} />
              Tạo hóa đơn mới
            </button>
          </div>
        </div>

        {/* Quick Filters */}
        <div className="flex items-center gap-3 mb-4">
          <Lightning size={20} className="text-yellow-500" weight="fill" />
          <span className="text-sm font-medium text-gray-700" style={{ fontFamily: 'Montserrat, sans-serif' }}>Lọc nhanh:</span>
          <button
            onClick={() => handleQuickFilter('today')}
            className="px-4 py-2 bg-sky-100 text-sky-700 rounded-lg hover:bg-sky-200 transition-colors text-sm font-medium"
            style={{ fontFamily: 'Montserrat, sans-serif' }}
          >
            Hôm nay
          </button>
          <button
            onClick={() => handleQuickFilter('week')}
            className="px-4 py-2 bg-purple-100 text-purple-700 rounded-lg hover:bg-purple-200 transition-colors text-sm font-medium"
            style={{ fontFamily: 'Montserrat, sans-serif' }}
          >
            Tuần này
          </button>
          <button
            onClick={() => handleQuickFilter('month')}
            className="px-4 py-2 bg-rose-100 text-rose-700 rounded-lg hover:bg-rose-200 transition-colors text-sm font-medium"
            style={{ fontFamily: 'Montserrat, sans-serif' }}
          >
            Tháng này
          </button>
          <button
            onClick={() => handleQuickFilter('all')}
            className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-sm font-medium"
            style={{ fontFamily: 'Montserrat, sans-serif' }}
          >
            Tất cả
          </button>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-2xl shadow-xl p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2" style={{ fontFamily: 'Montserrat, sans-serif' }}>
              <FunnelIcon size={20} />
              Bộ lọc chi tiết
            </h2>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="text-sm text-purple-600 hover:text-purple-700"
              style={{ fontFamily: 'Montserrat, sans-serif' }}
            >
              {showFilters ? 'Ẩn' : 'Hiện'}
            </button>
          </div>

          {showFilters && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Customer Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                    Khách hàng
                  </label>
                  <select
                    value={filters.customerId}
                    onChange={(e) => setFilters({ ...filters, customerId: e.target.value })}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-purple-300"
                    style={{ fontFamily: 'Montserrat, sans-serif' }}
                  >
                    <option value="">Tất cả khách hàng</option>
                    {customers.map(c => (
                      <option key={c.customerId} value={c.customerId}>
                        {c.name} - {c.phone}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Staff Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                    Nhân viên
                  </label>
                  <select
                    value={filters.staffId}
                    onChange={(e) => setFilters({ ...filters, staffId: e.target.value })}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-purple-300"
                    style={{ fontFamily: 'Montserrat, sans-serif' }}
                  >
                    <option value="">Tất cả nhân viên</option>
                    {staff.map(s => (
                      <option key={s.staffId} value={s.staffId}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Start Date */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                    Từ ngày
                  </label>
                  <input
                    type="date"
                    value={filters.startDate}
                    onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-purple-300"
                    style={{ fontFamily: 'Montserrat, sans-serif' }}
                  />
                </div>

                {/* End Date */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                    Đến ngày
                  </label>
                  <input
                    type="date"
                    value={filters.endDate}
                    onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-purple-300"
                    style={{ fontFamily: 'Montserrat, sans-serif' }}
                  />
                </div>
              </div>

              {/* Filter Actions */}
              <div className="flex gap-3">
                <button
                  onClick={handleApplyFilters}
                  className="px-6 py-2 bg-gradient-to-r from-purple-300 to-pink-300 text-gray-800 rounded-xl hover:from-purple-400 hover:to-pink-400 transition-all font-medium"
                  style={{ fontFamily: 'Montserrat, sans-serif' }}
                >
                  Áp dụng
                </button>
                <button
                  onClick={handleClearFilters}
                  className="px-6 py-2 border-2 border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors"
                  style={{ fontFamily: 'Montserrat, sans-serif' }}
                >
                  Xóa bộ lọc
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Results Summary */}
        <div className="mb-4 text-sm text-gray-600" style={{ fontFamily: 'Montserrat, sans-serif' }}>
          Tìm thấy <strong className="text-purple-600">{totalElements}</strong> hóa đơn
        </div>

        {/* Table */}
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
          {error ? (
            <div className="p-8 text-center text-red-600" style={{ fontFamily: 'Montserrat, sans-serif' }}>
              {error}
            </div>
          ) : loading ? (
            <div className="p-12 flex items-center justify-center">
              <Loader />
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gradient-to-r from-purple-50 to-pink-50 border-b-2 border-gray-200">
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                        Mã HĐ
                      </th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                        Ngày tạo
                      </th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                        Khách hàng
                      </th>
                      <th className="px-6 py-4 text-right text-sm font-semibold text-gray-700" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                        Giảm giá
                      </th>
                      <th className="px-6 py-4 text-right text-sm font-semibold text-gray-700" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                        Tổng cộng
                      </th>
                      <th className="px-6 py-4 text-center text-sm font-semibold text-gray-700" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                        Thao tác
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {invoices.length === 0 ? (
                      <tr>
                        <td colSpan="6" className="px-6 py-12 text-center text-gray-500" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                          Không có hóa đơn nào
                        </td>
                      </tr>
                    ) : (
                      invoices.map((invoice, index) => (
                        <tr
                          key={invoice.invoiceId}
                          className={`border-b border-gray-100 hover:bg-purple-50 transition-colors ${
                            index % 2 === 0 ? 'bg-white' : 'bg-gray-50'
                          }`}
                        >
                          <td className="px-6 py-4">
                            <span className="font-semibold text-purple-600" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                              #{invoice.invoiceId}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <div className="text-sm text-gray-800" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                              {new Date(invoice.createdAt).toLocaleDateString('vi-VN')}
                            </div>
                            <div className="text-xs text-gray-500" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                              {new Date(invoice.createdAt).toLocaleTimeString('vi-VN')}
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2">
                              <UserIcon size={18} className="text-blue-500" />
                              <span className="font-medium text-gray-800" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                                {invoice.customer?.name || 'Khách vãng lai'}
                              </span>
                            </div>
                            {invoice.customer?.phone && (
                              <div className="text-xs text-gray-500 ml-6" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                                {invoice.customer.phone}
                              </div>
                            )}
                          </td>
                          <td className="px-6 py-4 text-right">
                            <span className="text-sm text-orange-600 font-medium" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                              {invoice.discountAmount > 0 ? `-${invoice.discountAmount.toLocaleString()}đ` : '-'}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-right">
                            <span className="text-lg font-bold text-green-600" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                              {invoice.finalAmount.toLocaleString()}đ
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center justify-center gap-2">
                              <button
                                onClick={() => handleViewDetail(invoice.invoiceId)}
                                className="inline-flex items-center gap-1 px-3 py-2 bg-gradient-to-r from-indigo-200 to-purple-200 text-gray-800 rounded-lg hover:from-indigo-300 hover:to-purple-300 transition-all text-sm font-medium"
                                style={{ fontFamily: 'Montserrat, sans-serif' }}
                                title="Xem chi tiết"
                              >
                                <EyeIcon size={16} />
                                Chi tiết
                              </button>
                              <button
                                onClick={() => handleViewQR(invoice.invoiceId)}
                                className="inline-flex items-center gap-1 px-3 py-2 bg-gradient-to-r from-emerald-200 to-teal-200 text-gray-800 rounded-lg hover:from-emerald-300 hover:to-teal-300 transition-all text-sm font-medium"
                                style={{ fontFamily: 'Montserrat, sans-serif' }}
                                title="Xem mã QR"
                              >
                                <QrCode size={16} />
                                QR
                              </button>
                              <button
                                onClick={() => handleDownloadPDF(invoice.invoiceId)}
                                className="inline-flex items-center gap-1 px-3 py-2 bg-gradient-to-r from-amber-200 to-orange-200 text-gray-800 rounded-lg hover:from-amber-300 hover:to-orange-300 transition-all text-sm font-medium"
                                style={{ fontFamily: 'Montserrat, sans-serif' }}
                                title="Tải PDF"
                              >
                                <FilePdf size={16} />
                                PDF
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-between p-6 border-t border-gray-200">
                  <div className="text-sm text-gray-600" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                    Trang {currentPage + 1} / {totalPages}
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => setCurrentPage(Math.max(0, currentPage - 1))}
                      disabled={currentPage === 0}
                      className="px-4 py-2 border-2 border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                      style={{ fontFamily: 'Montserrat, sans-serif' }}
                    >
                      ← Trước
                    </button>

                    <div className="flex gap-1">
                      {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                        let pageNum;
                        if (totalPages <= 5) {
                          pageNum = i;
                        } else if (currentPage < 3) {
                          pageNum = i;
                        } else if (currentPage > totalPages - 4) {
                          pageNum = totalPages - 5 + i;
                        } else {
                          pageNum = currentPage - 2 + i;
                        }

                        return (
                          <button
                            key={pageNum}
                            onClick={() => setCurrentPage(pageNum)}
                            className={`px-4 py-2 rounded-lg transition-colors ${
                              currentPage === pageNum
                                ? 'bg-gradient-to-r from-purple-300 to-pink-300 text-gray-800 font-medium'
                                : 'border-2 border-gray-200 hover:bg-gray-50'
                            }`}
                            style={{ fontFamily: 'Montserrat, sans-serif' }}
                          >
                            {pageNum + 1}
                          </button>
                        );
                      })}
                    </div>

                    <button
                      onClick={() => setCurrentPage(Math.min(totalPages - 1, currentPage + 1))}
                      disabled={currentPage === totalPages - 1}
                      className="px-4 py-2 border-2 border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                      style={{ fontFamily: 'Montserrat, sans-serif' }}
                    >
                      Sau →
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Detail Modal */}
      {showDetailModal && selectedInvoice && (
        <InvoiceDetailModal
          invoice={selectedInvoice}
          onClose={() => {
            setShowDetailModal(false);
            setSelectedInvoice(null);
          }}
        />
      )}

      {/* QR Code Modal */}
      {!showDetailModal && selectedInvoice && selectedInvoice.qrCodeUrl && (
        <InvoiceQRModal 
          invoice={selectedInvoice} 
          onClose={() => setSelectedInvoice(null)} 
        />
      )}

      {/* Toast Notifications */}
      <Toaster ref={toast.toasterRef} defaultPosition="top-right" />
    </div>
  );
}

// Invoice Detail Modal Component
function InvoiceDetailModal({ invoice, onClose }) {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto animate-slide-up">
        {/* Header */}
        <div className="sticky top-0 bg-gradient-to-r from-purple-50 to-pink-50 p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                <ReceiptIcon size={28} className="text-purple-500" />
                Chi tiết Hóa đơn #{invoice.invoiceId}
              </h2>
              <p className="text-sm text-gray-600 mt-1" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                {new Date(invoice.createdAt).toLocaleString('vi-VN')}
              </p>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <XCircleIcon size={28} />
            </button>
          </div>
        </div>

        <div className="p-6">
          {/* Customer Info */}
          <div className="mb-6 p-4 bg-blue-50 rounded-xl border-2 border-blue-200">
            <h3 className="font-semibold text-gray-800 mb-2 flex items-center gap-2" style={{ fontFamily: 'Montserrat, sans-serif' }}>
              <UserIcon size={20} className="text-blue-500" />
              Thông tin khách hàng
            </h3>
            {invoice.customer ? (
              <div className="text-gray-700" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                <div className="font-medium text-lg">{invoice.customer.name}</div>
                <div className="text-sm">{invoice.customer.phone}</div>
              </div>
            ) : (
              <div className="text-gray-500 italic" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                Khách vãng lai
              </div>
            )}
          </div>

          {/* Services */}
          <div className="mb-6">
            <h3 className="font-semibold text-gray-800 mb-3" style={{ fontFamily: 'Montserrat, sans-serif' }}>
              Chi tiết dịch vụ
            </h3>
            <div className="space-y-4">
              {invoice.items.map((item, index) => (
                <div key={item.itemId} className="p-4 bg-gray-50 rounded-xl border border-gray-200">
                  {/* Service Header */}
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <div className="font-semibold text-gray-800 text-lg" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                        {index + 1}. {item.serviceItem.name}
                      </div>
                      <div className="text-sm text-gray-600" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                        {item.serviceItem.category}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold text-purple-600" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                        {item.itemPrice.toLocaleString()}đ
                      </div>
                    </div>
                  </div>

                  {/* Revenue Splits */}
                  <div className="ml-4 space-y-2">
                    <div className="text-sm font-medium text-gray-600" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                      Người làm:
                    </div>
                    {item.splits.map(split => (
                      <div key={split.revenueId} className="flex items-center justify-between p-2 bg-white rounded-lg">
                        <div className="flex items-center gap-2">
                          <UserIcon size={16} className="text-blue-500" />
                          <span className="text-sm font-medium text-gray-700" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                            {split.staff.name}
                          </span>
                        </div>
                        <div className="text-right">
                          <div className="text-sm text-gray-600" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                            Bẻ giá: <span className="font-medium">{split.revenueAmount.toLocaleString()}đ</span>
                          </div>
                          <div className="text-sm text-green-600 font-semibold" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                            Thực nhận: {split.finalRevenueAfterDiscount.toLocaleString()}đ
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Payment Summary */}
          <div className="p-6 bg-gradient-to-r from-green-50 to-blue-50 rounded-xl border-2 border-green-200">
            <h3 className="font-semibold text-gray-800 mb-4" style={{ fontFamily: 'Montserrat, sans-serif' }}>
              Tổng kết thanh toán
            </h3>

            <div className="space-y-3">
              <div className="flex items-center justify-between text-gray-700" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                <span>Tổng tiền dịch vụ:</span>
                <span className="font-semibold text-lg">{invoice.subTotalAmount.toLocaleString()}đ</span>
              </div>

              {invoice.discountAmount > 0 && (
                <div className="flex items-center justify-between text-orange-600" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                  <span>Giảm giá:</span>
                  <span className="font-semibold">-{invoice.discountAmount.toLocaleString()}đ</span>
                </div>
              )}

              <div className="pt-3 border-t-2 border-gray-300 flex items-center justify-between">
                <span className="text-lg font-bold text-gray-800" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                  Thành tiền:
                </span>
                <span className="text-3xl font-bold text-green-600" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                  {invoice.finalAmount.toLocaleString()}đ
                </span>
              </div>
            </div>

            {/* Payment Info */}
            {invoice.payments && invoice.payments.length > 0 && (
              <div className="mt-4 pt-4 border-t border-gray-300">
                <div className="text-sm text-gray-600 mb-2" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                  Thông tin thanh toán:
                </div>
                {invoice.payments.map(payment => (
                  <div key={payment.paymentId} className="text-sm text-gray-700" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                    ✅ Đã thanh toán <strong>{payment.amountPaid.toLocaleString()}đ</strong> bằng <strong>{payment.method}</strong>
                    <span className="text-xs text-gray-500 ml-2">
                      ({new Date(payment.paymentDate).toLocaleString('vi-VN')})
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 bg-white p-6 border-t border-gray-200">
          <button
            onClick={onClose}
            className="w-full py-3 bg-gradient-to-r from-purple-300 to-pink-300 text-gray-800 rounded-xl hover:from-purple-400 hover:to-pink-400 transition-all font-semibold"
            style={{ fontFamily: 'Montserrat, sans-serif' }}
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
}

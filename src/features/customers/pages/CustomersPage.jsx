import React, { useState, useEffect, useCallback } from 'react';
import {
  MagnifyingGlassIcon,
  PlusIcon,
  PencilIcon,
  TrashIcon,
  XIcon,
  UserIcon,
  PhoneIcon,
  NoteIcon,
} from '@phosphor-icons/react';
import customerAPI from '../../../api/customerAPI';
import Loader from '../../../components/Loader';

export default function CustomersPage() {
  // States
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Pagination & Filter states
  const [currentPage, setCurrentPage] = useState(0);
  const [pageSize] = useState(10);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [searchInput, setSearchInput] = useState(''); // For debounce
  const [sortOrder, setSortOrder] = useState('customerId,asc');
  
  // Modal states
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [currentCustomer, setCurrentCustomer] = useState(null);
  
  // Form states
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    notes: '',
  });
  const [formErrors, setFormErrors] = useState({});
  const [notification, setNotification] = useState(null);

  // Debounce search input (0.5s delay)
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearchTerm(searchInput);
    }, 500);
    
    return () => clearTimeout(timer);
  }, [searchInput]);

  // Reset to page 0 when search changes
  useEffect(() => {
    setCurrentPage(0);
  }, [searchTerm]);

  // Fetch customers
  const fetchCustomers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = {
        page: currentPage.toString(),
        size: pageSize.toString(),
        sort: sortOrder,
      };
      
      if (searchTerm.trim()) {
        params.search = searchTerm.trim();
      }
      
      const response = await customerAPI.getAll(params);
      
      if (response.success) {
        setCustomers(response.data || []);
        if (response.pagination) {
          setTotalPages(response.pagination.totalPages);
          setTotalElements(response.pagination.totalElements);
        }
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Không thể tải danh sách khách hàng');
    } finally {
      setLoading(false);
    }
  }, [currentPage, pageSize, sortOrder, searchTerm]);

  // Initial fetch
  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  // Show notification
  const showNotification = (message, type = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  };

  // Handle Create
  const handleCreate = () => {
    setFormData({ name: '', phone: '', notes: '' });
    setFormErrors({});
    setIsCreateModalOpen(true);
  };

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    setFormErrors({});
    
    try {
      const response = await customerAPI.create(formData);
      
      if (response.success) {
        showNotification(response.message || 'Tạo khách hàng mới thành công', 'success');
        setIsCreateModalOpen(false);
        setFormData({ name: '', phone: '', notes: '' });
        fetchCustomers();
      }
    } catch (err) {
      // Handle 400 Bad Request with validation errors
      if (err.response?.status === 400 && err.response?.data?.errors) {
        setFormErrors(err.response.data.errors);
        showNotification(err.response.data.message || 'Dữ liệu không hợp lệ', 'error');
      } 
      // Handle 409 Conflict (duplicate phone)
      else if (err.response?.status === 409) {
        const errorMsg = err.response?.data?.errors || err.response?.data?.message || 'Số điện thoại đã tồn tại';
        setFormErrors({ phone: errorMsg });
        showNotification(err.response.data.message || 'Dữ liệu bị trùng lặp', 'error');
      } 
      else {
        showNotification(err.response?.data?.message || 'Có lỗi xảy ra', 'error');
      }
    }
  };

  // Handle Edit
  const handleEdit = async (customer) => {
    setCurrentCustomer(customer);
    setFormData({
      name: customer.name,
      phone: customer.phone,
      notes: customer.notes || '',
    });
    setFormErrors({});
    setIsEditModalOpen(true);
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    setFormErrors({});
    
    try {
      const response = await customerAPI.update(currentCustomer.customerId, formData);
      
      if (response.success) {
        showNotification(response.message || 'Cập nhật khách hàng thành công', 'success');
        setIsEditModalOpen(false);
        setCurrentCustomer(null);
        fetchCustomers();
      }
    } catch (err) {
      // Handle 400 Bad Request and 409 Conflict
      if (err.response?.status === 400 && err.response?.data?.errors) {
        setFormErrors(err.response.data.errors);
        showNotification(err.response.data.message || 'Dữ liệu không hợp lệ', 'error');
      } else if (err.response?.status === 409) {
        const errorMsg = err.response?.data?.errors || err.response?.data?.message || 'Số điện thoại đã tồn tại';
        setFormErrors({ phone: errorMsg });
        showNotification(err.response.data.message || 'Dữ liệu bị trùng lặp', 'error');
      } else if (err.response?.status === 404) {
        showNotification('Khách hàng không tồn tại', 'error');
        setIsEditModalOpen(false);
        fetchCustomers();
      } else {
        showNotification(err.response?.data?.message || 'Có lỗi xảy ra', 'error');
      }
    }
  };

  // Handle Delete
  const handleDelete = (customer) => {
    setCurrentCustomer(customer);
    setIsDeleteModalOpen(true);
  };

  const handleDeleteConfirm = async () => {
    try {
      const response = await customerAPI.delete(currentCustomer.customerId);
      
      if (response.success) {
        showNotification(response.message || 'Xóa khách hàng thành công (soft delete)', 'success');
        setIsDeleteModalOpen(false);
        setCurrentCustomer(null);
        fetchCustomers();
      }
    } catch (err) {
      if (err.response?.status === 404) {
        showNotification('Khách hàng không tồn tại', 'error');
        setIsDeleteModalOpen(false);
        fetchCustomers();
      } else {
        showNotification(err.response?.data?.message || 'Có lỗi xảy ra', 'error');
      }
    }
  };

  // Format currency
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(amount);
  };

  // Format date
  const formatDate = (dateString) => {
    if (!dateString) return 'Chưa có';
    const date = new Date(dateString);
    return date.toLocaleDateString('vi-VN', { 
      year: 'numeric', 
      month: '2-digit', 
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading && customers.length === 0) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader />
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="max-w-7xl mx-auto">
        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2" style={{ fontFamily: 'Montserrat, sans-serif' }}>
            Quản lý Khách hàng
          </h1>
          <p className="text-gray-600" style={{ fontFamily: 'Montserrat, sans-serif' }}>
            Quản lý thông tin khách hàng của salon
          </p>
        </div>

        {/* Notification */}
        {notification && (
          <div className={`mb-6 p-4 rounded-xl shadow-lg animate-slide-up ${
            notification.type === 'success' 
              ? 'bg-green-100 border-l-4 border-green-400 text-green-800' 
              : 'bg-red-100 border-l-4 border-red-400 text-red-800'
          }`} style={{ fontFamily: 'Montserrat, sans-serif' }}>
            {notification.message}
          </div>
        )}

        {/* Filters & Actions */}
        <div className="bg-white rounded-2xl shadow-xl p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Search */}
            <div className="md:col-span-2">
              <div className="relative">
                <MagnifyingGlassIcon 
                  size={20} 
                  className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                />
                <input
                  type="text"
                  placeholder="Tìm theo tên hoặc SĐT... (tự động search sau 0.5s)"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-purple-300 transition-colors"
                  style={{ fontFamily: 'Montserrat, sans-serif' }}
                />
              </div>
            </div>

            {/* Sort Order */}
            <div>
              <select
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-300 transition-colors bg-white"
                style={{ fontFamily: 'Montserrat, sans-serif' }}
              >
                <option value="customerId,asc">🆔 ID tăng dần</option>
                <option value="customerId,desc">🆔 ID giảm dần</option>
                <option value="totalSpent,desc">💎 Khách VIP (chi tiêu cao)</option>
                <option value="lastVisitDate,desc">🕒 Khách mới (ghé gần đây)</option>
                <option value="name,asc">🔤 Tên A-Z</option>
                <option value="name,desc">🔤 Tên Z-A</option>
              </select>
            </div>

            {/* Create Button */}
            <div>
              <button
                onClick={handleCreate}
                className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-300 to-pink-300 text-gray-800 font-medium rounded-xl hover:from-purple-400 hover:to-pink-400 transition-all shadow-md hover:shadow-lg"
                style={{ fontFamily: 'Montserrat, sans-serif' }}
              >
                <PlusIcon size={20} weight="bold" />
                Tạo mới
              </button>
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
          {error ? (
            <div className="p-8 text-center text-red-600" style={{ fontFamily: 'Montserrat, sans-serif' }}>
              {error}
            </div>
          ) : customers.length === 0 ? (
            <div className="p-8 text-center text-gray-500" style={{ fontFamily: 'Montserrat, sans-serif' }}>
              Không tìm thấy khách hàng nào
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gradient-to-r from-purple-100 to-pink-100">
                    <tr>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                        ID
                      </th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                        Tên khách hàng
                      </th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                        Số điện thoại
                      </th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                        Ghi chú
                      </th>
                      <th className="px-6 py-4 text-right text-sm font-semibold text-gray-700" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                        Tổng chi tiêu
                      </th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                        Lần ghé cuối
                      </th>
                      <th className="px-6 py-4 text-center text-sm font-semibold text-gray-700" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                        Thao tác
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {customers.map((customer) => (
                      <tr key={customer.customerId} className="hover:bg-purple-50 transition-colors">
                        <td className="px-6 py-4 text-sm text-gray-900" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                          #{customer.customerId}
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <UserIcon size={18} className="text-purple-400" />
                            <span className="text-sm font-medium text-gray-900" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                              {customer.name}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <PhoneIcon size={18} className="text-blue-400" />
                            <span className="text-sm text-gray-700" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                              {customer.phone}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-sm text-gray-600 italic" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                            {customer.notes || '-'}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <span className={`text-sm font-semibold ${
                            customer.totalSpent >= 1000000 ? 'text-pink-600' : 'text-gray-700'
                          }`} style={{ fontFamily: 'Montserrat, sans-serif' }}>
                            {formatCurrency(customer.totalSpent || 0)}
                          </span>
                          {customer.totalSpent >= 1000000 && (
                            <span className="ml-1 text-xs">💎</span>
                          )}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                          {formatDate(customer.lastVisitDate)}
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center justify-center gap-2">
                            <button
                              onClick={() => handleEdit(customer)}
                              className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                              title="Sửa"
                            >
                              <PencilIcon size={18} weight="bold" />
                            </button>
                            <button
                              onClick={() => handleDelete(customer)}
                              className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                              title="Xóa"
                            >
                              <TrashIcon size={18} weight="bold" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              <div className="px-6 py-4 bg-gray-50 border-t border-gray-200">
                <div className="flex items-center justify-between">
                  <div className="text-sm text-gray-600" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                    Hiển thị {customers.length} trong tổng số {totalElements} khách hàng
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setCurrentPage(prev => Math.max(0, prev - 1))}
                      disabled={currentPage === 0}
                      className="px-4 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                      style={{ fontFamily: 'Montserrat, sans-serif' }}
                    >
                      Trước
                    </button>
                    <span className="text-sm text-gray-600" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                      Trang {currentPage + 1} / {totalPages || 1}
                    </span>
                    <button
                      onClick={() => setCurrentPage(prev => Math.min(totalPages - 1, prev + 1))}
                      disabled={currentPage >= totalPages - 1}
                      className="px-4 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                      style={{ fontFamily: 'Montserrat, sans-serif' }}
                    >
                      Sau
                    </button>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Create Modal */}
      {isCreateModalOpen && (
        <Modal
          title="Tạo khách hàng mới"
          onClose={() => setIsCreateModalOpen(false)}
          onSubmit={handleCreateSubmit}
        >
          <CustomerForm
            formData={formData}
            setFormData={setFormData}
            formErrors={formErrors}
          />
        </Modal>
      )}

      {/* Edit Modal */}
      {isEditModalOpen && (
        <Modal
          title="Cập nhật khách hàng"
          onClose={() => setIsEditModalOpen(false)}
          onSubmit={handleEditSubmit}
        >
          <CustomerForm
            formData={formData}
            setFormData={setFormData}
            formErrors={formErrors}
            isEdit
          />
        </Modal>
      )}

      {/* Delete Confirmation Modal */}
      {isDeleteModalOpen && (
        <Modal
          title="Xác nhận xóa"
          onClose={() => setIsDeleteModalOpen(false)}
          onSubmit={handleDeleteConfirm}
          submitText="Xóa"
          submitClassName="bg-red-500 hover:bg-red-600"
        >
          <div>
            <p className="text-gray-700" style={{ fontFamily: 'Montserrat, sans-serif' }}>
              Bạn có chắc chắn muốn xóa khách hàng{' '}
              <span className="font-semibold">"{currentCustomer?.name}"</span> không?
            </p>
            <p className="text-sm text-gray-500 mt-2" style={{ fontFamily: 'Montserrat, sans-serif' }}>
              Mọi hóa đơn cũ của khách vẫn được giữ lại.
            </p>
          </div>
        </Modal>
      )}
    </div>
  );
}

// Modal Component
function Modal({ title, children, onClose, onSubmit, submitText = 'Lưu', submitClassName = 'bg-gradient-to-r from-purple-300 to-pink-300 hover:from-purple-400 hover:to-pink-400 text-gray-800 font-medium' }) {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full animate-slide-up">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-2xl font-bold text-gray-800" style={{ fontFamily: 'Montserrat, sans-serif' }}>
            {title}
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <XIcon size={24} />
          </button>
        </div>
        <form onSubmit={onSubmit}>
          <div className="p-6">
            {children}
          </div>
          <div className="flex items-center justify-end gap-3 p-6 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2 border-2 border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors"
              style={{ fontFamily: 'Montserrat, sans-serif' }}
            >
              Hủy
            </button>
            <button
              type="submit"
              className={`px-6 py-2 text-white rounded-xl transition-all shadow-lg ${submitClassName}`}
              style={{ fontFamily: 'Montserrat, sans-serif' }}
            >
              {submitText}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// Customer Form Component
function CustomerForm({ formData, setFormData, formErrors }) {
  return (
    <div className="space-y-4">
      {/* Name */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2" style={{ fontFamily: 'Montserrat, sans-serif' }}>
          Tên khách hàng <span className="text-red-500">*</span>
        </label>
        <div className="relative">
          <UserIcon size={20} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            className={`w-full pl-10 pr-4 py-3 border-2 rounded-xl focus:outline-none transition-colors ${
              formErrors.name ? 'border-red-300 focus:border-red-500' : 'border-gray-200 focus:border-purple-300'
            }`}
            placeholder="Ví dụ: Chị Hằng, Anh Bảo..."
            style={{ fontFamily: 'Montserrat, sans-serif' }}
          />
        </div>
        {formErrors.name && (
          <p className="mt-1 text-sm text-red-600" style={{ fontFamily: 'Montserrat, sans-serif' }}>
            {formErrors.name}
          </p>
        )}
      </div>

      {/* Phone */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2" style={{ fontFamily: 'Montserrat, sans-serif' }}>
          Số điện thoại <span className="text-red-500">*</span>
        </label>
        <div className="relative">
          <PhoneIcon size={20} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
          <input
            type="tel"
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            className={`w-full pl-10 pr-4 py-3 border-2 rounded-xl focus:outline-none transition-colors ${
              formErrors.phone ? 'border-red-300 focus:border-red-500' : 'border-gray-200 focus:border-blue-300'
            }`}
            placeholder="0909123456"
            style={{ fontFamily: 'Montserrat, sans-serif' }}
          />
        </div>
        {formErrors.phone && (
          <p className="mt-1 text-sm text-red-600" style={{ fontFamily: 'Montserrat, sans-serif' }}>
            {formErrors.phone}
          </p>
        )}
      </div>

      {/* Notes */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2" style={{ fontFamily: 'Montserrat, sans-serif' }}>
          Ghi chú
        </label>
        <div className="relative">
          <NoteIcon size={20} className="absolute left-3 top-3 text-gray-400" />
          <textarea
            value={formData.notes}
            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            className="w-full pl-10 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-pink-300 transition-colors resize-none"
            placeholder="Khách VIP, hay làm gel..."
            rows="3"
            style={{ fontFamily: 'Montserrat, sans-serif' }}
          />
        </div>
        {formErrors.notes && (
          <p className="mt-1 text-sm text-red-600" style={{ fontFamily: 'Montserrat, sans-serif' }}>
            {formErrors.notes}
          </p>
        )}
      </div>
    </div>
  );
}

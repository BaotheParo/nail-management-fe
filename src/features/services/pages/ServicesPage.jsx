import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  MagnifyingGlassIcon,
  PlusIcon,
  PencilIcon,
  TrashIcon,
  XIcon,
} from '@phosphor-icons/react';
import serviceAPI from '../../../api/serviceAPI';
import Loader from '../../../components/Loader';

export default function ServicesPage() {
  // States
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Pagination & Filter states
  const [currentPage, setCurrentPage] = useState(0);
  const [pageSize] = useState(10);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [searchInput, setSearchInput] = useState(''); // For debounce
  const [selectedCategory, setSelectedCategory] = useState('');
  const [sortOrder, setSortOrder] = useState('serviceItemId,desc');
  
  // Modal states
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [currentService, setCurrentService] = useState(null);
  
  // Form states
  const [formData, setFormData] = useState({
    name: '',
    basePrice: '',
    category: '',
  });
  const [formErrors, setFormErrors] = useState({});
  const [notification, setNotification] = useState(null);

  // Extract unique categories from services
  const categories = useMemo(() => {
    const uniqueCategories = [...new Set(services.map(s => s.category))].filter(Boolean);
    return uniqueCategories.sort();
  }, [services]);

  // Fetch services
  const fetchServices = useCallback(async () => {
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
      
      if (selectedCategory) {
        params.category = selectedCategory;
      }
      
      const response = await serviceAPI.getAll(params);
      
      if (response.success) {
        setServices(response.data || []);
        if (response.pagination) {
          setTotalPages(response.pagination.totalPages);
          setTotalElements(response.pagination.totalElements);
        }
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Không thể tải danh sách dịch vụ');
    } finally {
      setLoading(false);
    }
  }, [currentPage, pageSize, sortOrder, searchTerm, selectedCategory]);

  // Initial fetch
  useEffect(() => {
    fetchServices();
  }, [fetchServices]);

  // Debounce search input (0.5s delay as per spec)
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearchTerm(searchInput);
    }, 500);
    
    return () => clearTimeout(timer);
  }, [searchInput]);

  // Reset to page 0 when filters change
  useEffect(() => {
    setCurrentPage(0);
  }, [searchTerm, selectedCategory]);

  // Show notification
  const showNotification = (message, type = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  };

  // Handle Create
  const handleCreate = () => {
    setFormData({ name: '', basePrice: '', category: '' });
    setFormErrors({});
    setIsCreateModalOpen(true);
  };

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    setFormErrors({});
    
    try {
      const response = await serviceAPI.create({
        name: formData.name,
        basePrice: parseFloat(formData.basePrice),
        category: formData.category,
      });
      
      if (response.success) {
        showNotification(response.message || 'Tạo dịch vụ mới thành công', 'success');
        setIsCreateModalOpen(false);
        setFormData({ name: '', basePrice: '', category: '' });
        fetchServices();
      }
    } catch (err) {
      // Handle 400 Bad Request with validation errors
      if (err.response?.status === 400 && err.response?.data?.errors) {
        setFormErrors(err.response.data.errors);
        showNotification(err.response.data.message || 'Dữ liệu không hợp lệ', 'error');
      } else {
        showNotification(err.response?.data?.message || 'Có lỗi xảy ra', 'error');
      }
    }
  };

  // Handle Edit
  const handleEdit = async (service) => {
    setCurrentService(service);
    setFormData({
      name: service.name,
      basePrice: service.basePrice.toString(),
      category: service.category,
    });
    setFormErrors({});
    setIsEditModalOpen(true);
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    setFormErrors({});
    
    try {
      const response = await serviceAPI.update(currentService.serviceItemId, {
        name: formData.name,
        basePrice: parseFloat(formData.basePrice),
        category: formData.category,
      });
      
      if (response.success) {
        showNotification(response.message || 'Cập nhật dịch vụ thành công', 'success');
        setIsEditModalOpen(false);
        setCurrentService(null);
        fetchServices();
      }
    } catch (err) {
      // Handle 400 Bad Request and 404 Not Found
      if (err.response?.status === 400 && err.response?.data?.errors) {
        setFormErrors(err.response.data.errors);
        showNotification(err.response.data.message || 'Dữ liệu không hợp lệ', 'error');
      } else if (err.response?.status === 404) {
        showNotification('Dịch vụ không tồn tại', 'error');
        setIsEditModalOpen(false);
        fetchServices();
      } else {
        showNotification(err.response?.data?.message || 'Có lỗi xảy ra', 'error');
      }
    }
  };

  // Handle Delete
  const handleDelete = (service) => {
    setCurrentService(service);
    setIsDeleteModalOpen(true);
  };

  const handleDeleteConfirm = async () => {
    try {
      const response = await serviceAPI.delete(currentService.serviceItemId);
      
      if (response.success) {
        showNotification(response.message || 'Xóa dịch vụ thành công (soft delete)', 'success');
        setIsDeleteModalOpen(false);
        setCurrentService(null);
        fetchServices();
      }
    } catch (err) {
      if (err.response?.status === 404) {
        showNotification('Dịch vụ không tồn tại', 'error');
        setIsDeleteModalOpen(false);
        fetchServices();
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

  if (loading && services.length === 0) {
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
            Quản lý Dịch vụ
          </h1>
          <p className="text-gray-600" style={{ fontFamily: 'Montserrat, sans-serif' }}>
            Quản lý các dịch vụ làm đẹp của salon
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
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            {/* Search */}
            <div className="md:col-span-2">
              <div className="relative">
                <MagnifyingGlassIcon 
                  size={20} 
                  className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                />
                <input
                  type="text"
                  placeholder="Tìm kiếm dịch vụ... (tự động search sau 0.5s)"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-pink-300 transition-colors"
                  style={{ fontFamily: 'Montserrat, sans-serif' }}
                />
              </div>
            </div>

            {/* Category Filter */}
            <div>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-purple-300 transition-colors"
                style={{ fontFamily: 'Montserrat, sans-serif' }}
              >
                <option value="">Tất cả danh mục</option>
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            {/* Sort Order */}
            <div>
              <select
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-300 transition-colors bg-white"
                style={{ fontFamily: 'Montserrat, sans-serif' }}
              >
                <option value="serviceItemId,desc">🆕 Mới nhất</option>
                <option value="serviceItemId,asc">⏰ Cũ nhất</option>
                <option value="name,asc">🔤 Tên A-Z</option>
                <option value="name,desc">🔤 Tên Z-A</option>
                <option value="basePrice,asc">💰 Giá thấp → cao</option>
                <option value="basePrice,desc">💰 Giá cao → thấp</option>
              </select>
            </div>

            {/* Create Button */}
            <div>
              <button
                onClick={handleCreate}
                className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-pink-300 to-purple-300 text-gray-800 font-medium rounded-xl hover:from-pink-400 hover:to-purple-400 transition-all shadow-md hover:shadow-lg"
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
          ) : services.length === 0 ? (
            <div className="p-8 text-center text-gray-500" style={{ fontFamily: 'Montserrat, sans-serif' }}>
              Không tìm thấy dịch vụ nào
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gradient-to-r from-pink-100 to-purple-100">
                    <tr>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                        ID
                      </th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                        Tên dịch vụ
                      </th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                        Giá
                      </th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                        Danh mục
                      </th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                        Trạng thái
                      </th>
                      <th className="px-6 py-4 text-center text-sm font-semibold text-gray-700" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                        Thao tác
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {services.map((service) => (
                      <tr 
                        key={service.serviceItemId}
                        className="hover:bg-pink-50 transition-colors"
                      >
                        <td className="px-6 py-4 text-sm text-gray-600" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                          #{service.serviceItemId}
                        </td>
                        <td className="px-6 py-4 text-sm font-medium text-gray-800" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                          {service.name}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-700 font-semibold" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                          {formatCurrency(service.basePrice)}
                        </td>
                        <td className="px-6 py-4">
                          <span className="inline-flex px-3 py-1 text-xs font-medium rounded-full bg-purple-100 text-purple-700" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                            {service.category}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex px-3 py-1 text-xs font-medium rounded-full ${
                            service.status === 'ACTIVE' 
                              ? 'bg-green-100 text-green-700' 
                              : 'bg-gray-100 text-gray-700'
                          }`} style={{ fontFamily: 'Montserrat, sans-serif' }}>
                            {service.status === 'ACTIVE' ? 'Hoạt động' : 'Không hoạt động'}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center justify-center gap-2">
                            <button
                              onClick={() => handleEdit(service)}
                              className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                              title="Sửa"
                            >
                              <PencilIcon size={18} weight="bold" />
                            </button>
                            <button
                              onClick={() => handleDelete(service)}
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
                    Hiển thị {services.length} trong tổng số {totalElements} dịch vụ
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
          title="Tạo dịch vụ mới"
          onClose={() => setIsCreateModalOpen(false)}
          onSubmit={handleCreateSubmit}
        >
          <ServiceForm
            formData={formData}
            setFormData={setFormData}
            formErrors={formErrors}
            categories={categories}
          />
        </Modal>
      )}

      {/* Edit Modal */}
      {isEditModalOpen && (
        <Modal
          title="Cập nhật dịch vụ"
          onClose={() => setIsEditModalOpen(false)}
          onSubmit={handleEditSubmit}
        >
          <ServiceForm
            formData={formData}
            setFormData={setFormData}
            formErrors={formErrors}
            categories={categories}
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
          <p className="text-gray-700" style={{ fontFamily: 'Montserrat, sans-serif' }}>
            Bạn có chắc chắn muốn xóa dịch vụ{' '}
            <span className="font-semibold">"{currentService?.name}"</span> không?
          </p>
          <p className="text-sm text-gray-500 mt-2" style={{ fontFamily: 'Montserrat, sans-serif' }}>
            Hành động này không thể hoàn tác.
          </p>
        </Modal>
      )}
    </div>
  );
}

// Modal Component
function Modal({ title, children, onClose, onSubmit, submitText = 'Lưu', submitClassName = 'bg-gradient-to-r from-pink-300 to-purple-300 hover:from-pink-400 hover:to-purple-400 text-gray-800 font-medium' }) {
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

// Service Form Component
function ServiceForm({ formData, setFormData, formErrors, categories, isEdit = false }) {
  return (
    <div className="space-y-4">
      {/* Name */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2" style={{ fontFamily: 'Montserrat, sans-serif' }}>
          Tên dịch vụ <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none transition-colors ${
            formErrors.name ? 'border-red-300 focus:border-red-500' : 'border-gray-200 focus:border-pink-300'
          }`}
          placeholder="Ví dụ: Sơn gel, Nối mi..."
          style={{ fontFamily: 'Montserrat, sans-serif' }}
        />
        {formErrors.name && (
          <p className="mt-1 text-sm text-red-600" style={{ fontFamily: 'Montserrat, sans-serif' }}>
            {formErrors.name}
          </p>
        )}
      </div>

      {/* Base Price */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2" style={{ fontFamily: 'Montserrat, sans-serif' }}>
          Giá dịch vụ (VNĐ) <span className="text-red-500">*</span>
        </label>
        <input
          type="number"
          value={formData.basePrice}
          onChange={(e) => setFormData({ ...formData, basePrice: e.target.value })}
          className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none transition-colors ${
            formErrors.basePrice ? 'border-red-300 focus:border-red-500' : 'border-gray-200 focus:border-purple-300'
          }`}
          placeholder="150000"
          min="0"
          step="1000"
          style={{ fontFamily: 'Montserrat, sans-serif' }}
        />
        {formErrors.basePrice && (
          <p className="mt-1 text-sm text-red-600" style={{ fontFamily: 'Montserrat, sans-serif' }}>
            {formErrors.basePrice}
          </p>
        )}
      </div>

      {/* Category */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2" style={{ fontFamily: 'Montserrat, sans-serif' }}>
          Danh mục <span className="text-red-500">*</span>
        </label>
        {isEdit || categories.length === 0 ? (
          <input
            type="text"
            value={formData.category}
            onChange={(e) => setFormData({ ...formData, category: e.target.value })}
            className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none transition-colors ${
              formErrors.category ? 'border-red-300 focus:border-red-500' : 'border-gray-200 focus:border-blue-300'
            }`}
            placeholder="Ví dụ: Nails, Lông mi, Spa..."
            style={{ fontFamily: 'Montserrat, sans-serif' }}
          />
        ) : (
          <select
            value={formData.category}
            onChange={(e) => setFormData({ ...formData, category: e.target.value })}
            className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none transition-colors ${
              formErrors.category ? 'border-red-300 focus:border-red-500' : 'border-gray-200 focus:border-blue-300'
            }`}
            style={{ fontFamily: 'Montserrat, sans-serif' }}
          >
            <option value="">-- Chọn hoặc nhập mới --</option>
            {categories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        )}
        {formErrors.category && (
          <p className="mt-1 text-sm text-red-600" style={{ fontFamily: 'Montserrat, sans-serif' }}>
            {formErrors.category}
          </p>
        )}
        <p className="mt-1 text-xs text-gray-500" style={{ fontFamily: 'Montserrat, sans-serif' }}>
          {isEdit ? 'Có thể sửa danh mục' : 'Chọn từ danh sách hoặc nhập danh mục mới'}
        </p>
      </div>
    </div>
  );
}

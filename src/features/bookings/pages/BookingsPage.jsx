import React, { useState, useEffect, useCallback } from 'react';
import {
  CalendarIcon,
  PlusIcon,
  XIcon,
  UserIcon,
  PhoneIcon,
  ClockIcon,
  NoteIcon,
  CheckCircleIcon,
  XCircleIcon,
  TrashIcon,
  CaretLeftIcon,
  CaretRightIcon,
  ListIcon,
} from '@phosphor-icons/react';
import bookingAPI from '../../../api/bookingAPI';
import customerAPI from '../../../api/customerAPI';
import staffAPI from '../../../api/staffAPI';
import Loader from '../../../components/Loader';

// Status colors
const STATUS_COLORS = {
  CONFIRMED: { bg: 'bg-blue-100', border: 'border-blue-400', text: 'text-blue-700', name: 'Đã xác nhận' },
  COMPLETED: { bg: 'bg-green-100', border: 'border-green-400', text: 'text-green-700', name: 'Hoàn thành' },
  CANCELLED: { bg: 'bg-gray-100', border: 'border-gray-400', text: 'text-gray-500', name: 'Đã hủy' },
};

// Staff colors for calendar events
const STAFF_COLORS = [
  { bg: 'bg-pink-100', border: 'border-pink-400', text: 'text-pink-700' },
  { bg: 'bg-purple-100', border: 'border-purple-400', text: 'text-purple-700' },
  { bg: 'bg-blue-100', border: 'border-blue-400', text: 'text-blue-700' },
  { bg: 'bg-green-100', border: 'border-green-400', text: 'text-green-700' },
  { bg: 'bg-yellow-100', border: 'border-yellow-400', text: 'text-yellow-700' },
  { bg: 'bg-orange-100', border: 'border-orange-400', text: 'text-orange-700' },
];

export default function BookingsPage() {
  // States
  const [bookings, setBookings] = useState([]);
  const [staff, setStaff] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // View states
  const [viewMode, setViewMode] = useState('week'); // 'week', 'day', or 'list'
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedStaffId, setSelectedStaffId] = useState(null); // null = all staff
  
  // List view states
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState(''); // '', 'CONFIRMED', 'COMPLETED', 'CANCELLED'
  
  // Modal states
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState(null);
  
  // Form states
  const [formData, setFormData] = useState({
    customerId: null,
    staffId: null,
    startTime: '',
    endTime: '',
    notes: '',
  });
  const [formErrors, setFormErrors] = useState({});
  const [notification, setNotification] = useState(null);
  const [searchCustomer, setSearchCustomer] = useState('');
  const [customerSearchResults, setCustomerSearchResults] = useState([]);

  // Calculate date range based on view
  const getDateRange = useCallback(() => {
    const start = new Date(currentDate);
    const end = new Date(currentDate);
    
    if (viewMode === 'week') {
      // Get Monday of current week
      const day = start.getDay();
      const diff = start.getDate() - day + (day === 0 ? -6 : 1);
      start.setDate(diff);
      start.setHours(0, 0, 0, 0);
      
      // Get Sunday
      end.setDate(start.getDate() + 6);
      end.setHours(23, 59, 59, 999);
    } else {
      // Single day
      start.setHours(0, 0, 0, 0);
      end.setHours(23, 59, 59, 999);
    }
    
    return { start, end };
  }, [currentDate, viewMode]);

  // Format date for API (YYYY-MM-DD)
  const formatDateForAPI = (date) => {
    return date.toISOString().split('T')[0];
  };

  // Fetch staff list
  useEffect(() => {
    const fetchStaff = async () => {
      try {
        const response = await staffAPI.getAll();
        if (response.success) {
          setStaff(response.data || []);
        }
      } catch (err) {
        console.error('Error fetching staff:', err);
      }
    };
    fetchStaff();
  }, []);

  // Fetch bookings
  const fetchBookings = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      // Always use date range (same API for both calendar and list view)
      const { start, end } = getDateRange();
      const params = {
        startDate: formatDateForAPI(start),
        endDate: formatDateForAPI(end),
        page: '0',
        size: '500', // Large size to get all bookings
      };
      
      if (selectedStaffId) {
        params.staffId = selectedStaffId.toString();
      }
      
      if (statusFilter && viewMode === 'list') {
        // Status filter only used in list view
        params.status = statusFilter;
      }
      
      console.log('Fetching bookings with params:', params);
      const response = await bookingAPI.getAll(params);
      console.log('Bookings response:', response);
      
      if (response.success) {
        // Normalize data: backend returns 'startime' instead of 'startTime'
        const normalizedBookings = (response.data || []).map(booking => ({
          ...booking,
          startTime: booking.startTime || booking.startime || booking.endTime,
        }));
        console.log('Setting bookings (normalized):', normalizedBookings);
        setBookings(normalizedBookings);
      } else {
        console.warn('Response not successful:', response);
      }
    } catch (err) {
      console.error('Error fetching bookings:', err);
      setError(err.response?.data?.message || 'Không thể tải danh sách lịch hẹn');
    } finally {
      setLoading(false);
    }
  }, [selectedStaffId, getDateRange, viewMode, statusFilter]);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  // Search customers
  useEffect(() => {
    const searchCustomers = async () => {
      if (searchCustomer.length < 2) {
        setCustomerSearchResults([]);
        return;
      }
      
      try {
        const response = await customerAPI.getAll({
          search: searchCustomer,
          page: '0',
          size: '10',
        });
        if (response.success) {
          setCustomerSearchResults(response.data || []);
        }
      } catch (err) {
        console.error('Error searching customers:', err);
      }
    };
    
    const timer = setTimeout(searchCustomers, 300);
    return () => clearTimeout(timer);
  }, [searchCustomer]);

  // Show notification
  const showNotification = (message, type = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  };

  // Navigation
  const goToPrevious = () => {
    const newDate = new Date(currentDate);
    if (viewMode === 'week') {
      newDate.setDate(newDate.getDate() - 7);
    } else {
      newDate.setDate(newDate.getDate() - 1);
    }
    setCurrentDate(newDate);
  };

  const goToNext = () => {
    const newDate = new Date(currentDate);
    if (viewMode === 'week') {
      newDate.setDate(newDate.getDate() + 7);
    } else {
      newDate.setDate(newDate.getDate() + 1);
    }
    setCurrentDate(newDate);
  };

  const goToToday = () => {
    setCurrentDate(new Date());
  };

  // Create booking
  const handleSlotClick = (date, hour, staffId) => {
    const startTime = new Date(date);
    startTime.setHours(hour, 0, 0, 0);
    const endTime = new Date(startTime);
    endTime.setHours(hour + 1, 0, 0, 0);
    
    setFormData({
      customerId: null,
      staffId: staffId || (staff.length > 0 ? staff[0].staffId : null),
      startTime: formatDateTime(startTime),
      endTime: formatDateTime(endTime),
      notes: '',
    });
    setFormErrors({});
    setSearchCustomer('');
    setCustomerSearchResults([]);
    setIsCreateModalOpen(true);
  };

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    setFormErrors({});
    
    try {
      // Prepare data - remove customerId if null (for walk-in customers)
      const submitData = {
        staffId: formData.staffId,
        startTime: formData.startTime,
        endTime: formData.endTime,
        notes: formData.notes || '',
      };
      
      // Only include customerId if it's not null
      if (formData.customerId) {
        submitData.customerId = formData.customerId;
      }
      
      console.log('Submitting booking data:', submitData);
      
      const response = await bookingAPI.create(submitData);
      
      if (response.success) {
        showNotification(response.message || 'Tạo lịch hẹn thành công', 'success');
        setIsCreateModalOpen(false);
        fetchBookings();
      }
    } catch (err) {
      console.error('Booking creation error:', err.response?.data);
      if (err.response?.status === 400) {
        if (err.response?.data?.errors) {
          setFormErrors(err.response.data.errors);
        }
        showNotification(err.response?.data?.message || 'Dữ liệu không hợp lệ', 'error');
      } else if (err.response?.status === 404) {
        showNotification('Khách hàng hoặc nhân viên không tồn tại', 'error');
      } else {
        showNotification(err.response?.data?.message || 'Có lỗi xảy ra', 'error');
      }
    }
  };

  // View booking details
  const handleBookingClick = (booking) => {
    setSelectedBooking(booking);
    setIsDetailModalOpen(true);
  };

  // Update status
  const handleUpdateStatus = async (status) => {
    try {
      const response = await bookingAPI.updateStatus(selectedBooking.bookingId, { status });
      
      if (response.success) {
        showNotification(response.message || 'Cập nhật trạng thái thành công', 'success');
        setIsDetailModalOpen(false);
        fetchBookings();
      }
    } catch (err) {
      showNotification(err.response?.data?.message || 'Có lỗi xảy ra', 'error');
    }
  };

  // Delete booking
  const handleDelete = async () => {
    if (!window.confirm('Bạn có chắc muốn XÓA HẲN lịch hẹn này không? (Hành động này không thể hoàn tác)')) {
      return;
    }
    
    try {
      const response = await bookingAPI.delete(selectedBooking.bookingId);
      
      if (response.success) {
        showNotification(response.message || 'Xóa lịch hẹn thành công', 'success');
        setIsDetailModalOpen(false);
        fetchBookings();
      }
    } catch (err) {
      showNotification(err.response?.data?.message || 'Có lỗi xảy ra', 'error');
    }
  };

  // Utility functions
  const formatDateTime = (date) => {
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const hours = String(d.getHours()).padStart(2, '0');
    const minutes = String(d.getMinutes()).padStart(2, '0');
    return `${year}-${month}-${day}T${hours}:${minutes}:00`;
  };

  const formatTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('vi-VN', { weekday: 'short', day: '2-digit', month: '2-digit' });
  };

  const getStaffColor = (staffId) => {
    const index = staff.findIndex(s => s.staffId === staffId);
    return STAFF_COLORS[index % STAFF_COLORS.length];
  };

  // Generate calendar grid
  const generateCalendarGrid = () => {
    const { start } = getDateRange();
    const days = [];
    
    if (viewMode === 'week') {
      for (let i = 0; i < 7; i++) {
        const day = new Date(start);
        day.setDate(start.getDate() + i);
        days.push(day);
      }
    } else {
      days.push(new Date(start));
    }
    
    return days;
  };

  const hours = Array.from({ length: 14 }, (_, i) => i + 8); // 8AM to 9PM
  const days = generateCalendarGrid();

  // Get bookings for a specific time slot
  const getBookingsForSlot = (date, hour, staffId = null) => {
    const slotStart = new Date(date);
    slotStart.setHours(hour, 0, 0, 0);
    const slotEnd = new Date(slotStart);
    slotEnd.setHours(hour + 1, 0, 0, 0);
    
    const filtered = bookings.filter(booking => {
      // Handle both startTime and startime (backend typo)
      const startTimeStr = booking.startTime || booking.startime;
      const endTimeStr = booking.endTime;
      
      if (!endTimeStr) {
        console.warn('Booking missing endTime:', booking);
        return false;
      }
      
      // If no startTime, use endTime as the appointment time
      const bookingTime = new Date(startTimeStr || endTimeStr);
      
      // Check if booking date matches slot date
      const isSameDay = bookingTime.toDateString() === date.toDateString();
      
      // Check if booking hour matches slot hour
      const bookingHour = bookingTime.getHours();
      const isInHourSlot = bookingHour === hour;
      
      const isStaffMatch = !staffId || booking.staff?.staffId === staffId;
      
      const matches = isSameDay && isInHourSlot && isStaffMatch;
      
      if (matches) {
        console.log('✅ Booking matched:', {
          bookingId: booking.bookingId,
          date: bookingTime.toDateString(),
          hour: bookingHour,
          slotDate: date.toDateString(),
          slotHour: hour,
        });
      }
      
      return matches;
    });
    
    return filtered;
  };

  if (loading && bookings.length === 0) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader />
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2" style={{ fontFamily: 'Montserrat, sans-serif' }}>
            Quản lý Lịch hẹn
          </h1>
          <p className="text-gray-600" style={{ fontFamily: 'Montserrat, sans-serif' }}>
            Xem và quản lý lịch hẹn của khách hàng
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

        {/* Controls */}
        <div className="bg-white rounded-2xl shadow-xl p-6 mb-6">
          <div className="flex flex-wrap items-center gap-4">
            {/* Navigation */}
            <div className="flex items-center gap-2">
              <button
                onClick={goToPrevious}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                title={viewMode === 'week' ? 'Tuần trước' : 'Ngày trước'}
              >
                <CaretLeftIcon size={24} weight="bold" />
              </button>
              <button
                onClick={goToToday}
                className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                style={{ fontFamily: 'Montserrat, sans-serif' }}
              >
                Hôm nay
              </button>
              <button
                onClick={goToNext}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                title={viewMode === 'week' ? 'Tuần sau' : 'Ngày sau'}
              >
                <CaretRightIcon size={24} weight="bold" />
              </button>
            </div>

            {/* Current Date Display */}
            <div className="flex-1">
              <h2 className="text-xl font-bold text-gray-800" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                {viewMode === 'week' 
                  ? `Tuần ${formatDate(days[0])} - ${formatDate(days[6])}`
                  : formatDate(currentDate)
                }
              </h2>
            </div>

            {/* View Mode Toggle */}
            <div className="flex gap-2">
              <button
                onClick={() => setViewMode('day')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                  viewMode === 'day'
                    ? 'bg-gradient-to-r from-indigo-300 to-purple-300 text-gray-800 font-medium'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
                style={{ fontFamily: 'Montserrat, sans-serif' }}
              >
                <CalendarIcon size={18} />
                Ngày
              </button>
              <button
                onClick={() => setViewMode('week')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                  viewMode === 'week'
                    ? 'bg-gradient-to-r from-indigo-300 to-purple-300 text-gray-800 font-medium'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
                style={{ fontFamily: 'Montserrat, sans-serif' }}
              >
                <CalendarIcon size={18} />
                Tuần
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                  viewMode === 'list'
                    ? 'bg-gradient-to-r from-indigo-300 to-purple-300 text-gray-800 font-medium'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
                style={{ fontFamily: 'Montserrat, sans-serif' }}
              >
                <ListIcon size={18} />
                Danh sách
              </button>
            </div>

            {/* Staff Filter */}
            <select
              value={selectedStaffId || ''}
              onChange={(e) => setSelectedStaffId(e.target.value ? parseInt(e.target.value) : null)}
              className="px-4 py-2 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-300"
              style={{ fontFamily: 'Montserrat, sans-serif' }}
            >
              <option value="">Tất cả nhân viên</option>
              {staff.map(s => (
                <option key={s.staffId} value={s.staffId}>
                  {s.name}
                </option>
              ))}
            </select>

            {/* Create Button */}
            <button
              onClick={() => handleSlotClick(currentDate, 9, null)}
              className="flex items-center gap-2 px-6 py-2 bg-gradient-to-r from-indigo-300 to-purple-300 text-gray-800 font-medium rounded-xl hover:from-indigo-400 hover:to-purple-400 transition-all shadow-md"
              style={{ fontFamily: 'Montserrat, sans-serif' }}
            >
              <PlusIcon size={20} weight="bold" />
              Tạo lịch hẹn
            </button>
          </div>
        </div>

        {/* Content Area */}
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
          {error ? (
            <div className="p-8 text-center text-red-600" style={{ fontFamily: 'Montserrat, sans-serif' }}>
              {error}
            </div>
          ) : viewMode === 'list' ? (
            <ListViewContent
              bookings={bookings}
              searchTerm={searchTerm}
              setSearchTerm={setSearchTerm}
              statusFilter={statusFilter}
              setStatusFilter={setStatusFilter}
              onBookingClick={handleBookingClick}
              loading={loading}
            />
          ) : (
            <div className="overflow-x-auto">
              <div className="min-w-[800px]">
                {/* Header Row */}
                <div className="grid grid-cols-8 border-b-2 border-gray-200 bg-gradient-to-r from-blue-50 to-purple-50">
                  <div className="p-4 text-sm font-semibold text-gray-600" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                    Giờ
                  </div>
                  {days.map((day, idx) => (
                    <div key={idx} className="p-4 text-center border-l border-gray-200">
                      <div className="text-sm font-semibold text-gray-600" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                        {day.toLocaleDateString('vi-VN', { weekday: 'short' })}
                      </div>
                      <div className="text-lg font-bold text-gray-800" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                        {day.getDate()}/{day.getMonth() + 1}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Time Slots */}
                {hours.map(hour => (
                  <div key={hour} className="grid grid-cols-8 border-b border-gray-100">
                    {/* Hour Label */}
                    <div className="p-4 text-sm font-medium text-gray-600 bg-gray-50" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                      {hour}:00
                    </div>

                    {/* Day Columns */}
                    {days.map((day, dayIdx) => {
                      const slotBookings = getBookingsForSlot(day, hour);
                      
                      return (
                        <div
                          key={dayIdx}
                          className="border-l border-gray-200 p-2 min-h-[80px] hover:bg-blue-50 transition-colors cursor-pointer relative"
                          onClick={() => handleSlotClick(day, hour, selectedStaffId)}
                        >
                          {slotBookings.map(booking => {
                            const colors = booking.status === 'CANCELLED' 
                              ? STATUS_COLORS.CANCELLED 
                              : getStaffColor(booking.staff.staffId);
                            
                            return (
                              <div
                                key={booking.bookingId}
                                className={`${colors.bg} ${colors.border} border-l-4 rounded p-2 mb-1 text-xs ${colors.text} hover:shadow-md transition-shadow cursor-pointer`}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleBookingClick(booking);
                                }}
                                style={{ fontFamily: 'Montserrat, sans-serif' }}
                              >
                                <div className="font-semibold truncate">
                                  {booking.customer?.name || 'Khách vãng lai'}
                                </div>
                                <div className="text-xs opacity-75">
                                  {formatTime(booking.startTime)} - {formatTime(booking.endTime)}
                                </div>
                                <div className="text-xs opacity-75">
                                  👤 {booking.staff.name}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Create Modal */}
      {isCreateModalOpen && (
        <BookingFormModal
          title="Tạo lịch hẹn mới"
          formData={formData}
          setFormData={setFormData}
          formErrors={formErrors}
          staff={staff}
          searchCustomer={searchCustomer}
          setSearchCustomer={setSearchCustomer}
          customerSearchResults={customerSearchResults}
          onClose={() => setIsCreateModalOpen(false)}
          onSubmit={handleCreateSubmit}
        />
      )}

      {/* Detail Modal */}
      {isDetailModalOpen && selectedBooking && (
        <BookingDetailModal
          booking={selectedBooking}
          onClose={() => setIsDetailModalOpen(false)}
          onUpdateStatus={handleUpdateStatus}
          onDelete={handleDelete}
        />
      )}
    </div>
  );
}

// List View Component
function ListViewContent({ 
  bookings, 
  searchTerm, 
  setSearchTerm, 
  statusFilter, 
  setStatusFilter,
  onBookingClick,
  loading,
}) {
  const [currentPage, setCurrentPage] = useState(0);
  const itemsPerPage = 10;

  // Utility function
  const formatTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
  };

  // Filter bookings by search term and status (client-side)
  const filteredBookings = bookings.filter(booking => {
    const matchSearch = !searchTerm || 
      booking.customer?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      booking.customer?.phone?.includes(searchTerm) ||
      booking.staff?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      booking.notes?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchStatus = !statusFilter || booking.status === statusFilter;
    
    return matchSearch && matchStatus;
  });

  // Paginate filtered results
  const totalPages = Math.ceil(filteredBookings.length / itemsPerPage);
  const paginatedBookings = filteredBookings.slice(
    currentPage * itemsPerPage,
    (currentPage + 1) * itemsPerPage
  );

  // Reset to first page when filter changes
  const handleStatusChange = (e) => {
    setStatusFilter(e.target.value);
    setCurrentPage(0);
  };

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
    setCurrentPage(0);
  };

  return (
    <div className="p-6">
      {/* Search and Filter Bar */}
      <div className="flex flex-wrap gap-4 mb-6">
        {/* Search */}
        <div className="flex-1 min-w-[300px]">
          <input
            type="text"
            value={searchTerm}
            onChange={handleSearchChange}
            placeholder="🔍 Tìm theo tên KH, SĐT, nhân viên, ghi chú..."
            className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-purple-300"
            style={{ fontFamily: 'Montserrat, sans-serif' }}
          />
        </div>

        {/* Status Filter */}
        <select
          value={statusFilter}
          onChange={handleStatusChange}
          className="px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-300"
          style={{ fontFamily: 'Montserrat, sans-serif' }}
        >
          <option value="">📋 Tất cả trạng thái</option>
          <option value="CONFIRMED">✅ Đã xác nhận</option>
          <option value="COMPLETED">✔️ Hoàn thành</option>
          <option value="CANCELLED">❌ Đã hủy</option>
        </select>
        
        <div className="text-sm text-gray-600" style={{ fontFamily: 'Montserrat, sans-serif' }}>
          Tổng: <span className="font-bold text-purple-600">{filteredBookings.length}</span> lịch hẹn
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="bg-gradient-to-r from-blue-50 to-purple-50 border-b-2 border-gray-200">
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                ID
              </th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                Khách hàng
              </th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                Nhân viên
              </th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                Thời gian
              </th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                Ghi chú
              </th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                Trạng thái
              </th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="6" className="px-6 py-12 text-center">
                  <Loader />
                </td>
              </tr>
            ) : paginatedBookings.length === 0 ? (
              <tr>
                <td colSpan="6" className="px-6 py-12 text-center text-gray-500" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                  {searchTerm || statusFilter ? '🔍 Không tìm thấy lịch hẹn nào' : '📅 Chưa có lịch hẹn nào'}
                </td>
              </tr>
            ) : (
              paginatedBookings.map((booking, index) => {
                const statusColor = STATUS_COLORS[booking.status];
                const isEven = index % 2 === 0;
                
                return (
                  <tr
                    key={booking.bookingId}
                    onClick={() => onBookingClick(booking)}
                    className={`border-b border-gray-100 cursor-pointer transition-colors ${
                      isEven ? 'bg-white hover:bg-purple-50' : 'bg-gray-50 hover:bg-purple-50'
                    }`}
                  >
                    <td className="px-6 py-4 text-sm text-gray-600" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                      #{booking.bookingId}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <UserIcon size={18} className="text-purple-500" />
                        <div>
                          <div className="font-medium text-gray-800" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                            {booking.customer?.name || 'Khách vãng lai'}
                          </div>
                          {booking.customer?.phone && (
                            <div className="text-sm text-gray-500" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                              {booking.customer.phone}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <UserIcon size={18} className="text-blue-500" />
                        <span className="font-medium text-gray-800" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                          {booking.staff?.name}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <ClockIcon size={18} className="text-green-500" />
                        <div>
                          <div className="text-sm font-medium text-gray-800" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                            {new Date(booking.startTime || booking.endTime).toLocaleDateString('vi-VN')}
                          </div>
                          <div className="text-xs text-gray-500" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                            {formatTime(booking.startTime || booking.endTime)} - {formatTime(booking.endTime)}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600 max-w-xs truncate" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                      {booking.notes || '-'}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold ${statusColor.bg} ${statusColor.text}`} style={{ fontFamily: 'Montserrat, sans-serif' }}>
                        {statusColor.name}
                      </span>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-6 pt-6 border-t border-gray-200">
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
                        ? 'bg-gradient-to-r from-indigo-300 to-purple-300 text-gray-800 font-medium'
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
    </div>
  );
}

// Booking Form Modal Component
function BookingFormModal({ 
  title, 
  formData, 
  setFormData, 
  formErrors, 
  staff,
  searchCustomer,
  setSearchCustomer,
  customerSearchResults,
  onClose, 
  onSubmit 
}) {
  const [selectedCustomer, setSelectedCustomer] = useState(null);

  const handleCustomerSelect = (customer) => {
    setSelectedCustomer(customer);
    setFormData({ ...formData, customerId: customer.customerId });
    setSearchCustomer('');
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full animate-slide-up max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-gray-200 sticky top-0 bg-white">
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
          <div className="p-6 space-y-4">
            {/* Customer Search */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                Khách hàng
              </label>
              {selectedCustomer ? (
                <div className="flex items-center justify-between p-3 bg-purple-50 rounded-xl border-2 border-purple-200">
                  <div className="flex items-center gap-2">
                    <UserIcon size={20} className="text-purple-600" />
                    <div>
                      <div className="font-medium text-gray-800" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                        {selectedCustomer.name}
                      </div>
                      <div className="text-sm text-gray-600" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                        {selectedCustomer.phone}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCustomer(null);
                      setFormData({ ...formData, customerId: null });
                    }}
                    className="p-1 hover:bg-purple-100 rounded"
                  >
                    <XIcon size={20} />
                  </button>
                </div>
              ) : (
                <div className="relative">
                  <input
                    type="text"
                    value={searchCustomer}
                    onChange={(e) => setSearchCustomer(e.target.value)}
                    placeholder="Tìm theo tên hoặc SĐT..."
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-purple-300"
                    style={{ fontFamily: 'Montserrat, sans-serif' }}
                  />
                  {customerSearchResults.length > 0 && (
                    <div className="absolute z-10 w-full mt-1 bg-white border-2 border-gray-200 rounded-xl shadow-lg max-h-48 overflow-y-auto">
                      {customerSearchResults.map(customer => (
                        <button
                          key={customer.customerId}
                          type="button"
                          onClick={() => handleCustomerSelect(customer)}
                          className="w-full p-3 text-left hover:bg-purple-50 transition-colors"
                        >
                          <div className="font-medium text-gray-800" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                            {customer.name}
                          </div>
                          <div className="text-sm text-gray-600" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                            {customer.phone}
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
              <p className="mt-1 text-xs text-gray-500" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                Để trống nếu là khách vãng lai
              </p>
            </div>

            {/* Staff */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                Nhân viên <span className="text-red-500">*</span>
              </label>
              <select
                value={formData.staffId || ''}
                onChange={(e) => setFormData({ ...formData, staffId: parseInt(e.target.value) })}
                className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none transition-colors ${
                  formErrors.staffId ? 'border-red-300' : 'border-gray-200 focus:border-blue-300'
                }`}
                style={{ fontFamily: 'Montserrat, sans-serif' }}
              >
                <option value="">-- Chọn nhân viên --</option>
                {staff.map(s => (
                  <option key={s.staffId} value={s.staffId}>
                    {s.name}
                  </option>
                ))}
              </select>
              {formErrors.staffId && (
                <p className="mt-1 text-sm text-red-600" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                  {formErrors.staffId}
                </p>
              )}
            </div>

            {/* Start Time */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                Thời gian bắt đầu <span className="text-red-500">*</span>
              </label>
              <input
                type="datetime-local"
                value={formData.startTime}
                onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none transition-colors ${
                  formErrors.startTime ? 'border-red-300' : 'border-gray-200 focus:border-blue-300'
                }`}
                style={{ fontFamily: 'Montserrat, sans-serif' }}
              />
              {formErrors.startTime && (
                <p className="mt-1 text-sm text-red-600" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                  {formErrors.startTime}
                </p>
              )}
            </div>

            {/* End Time */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                Thời gian kết thúc <span className="text-red-500">*</span>
              </label>
              <input
                type="datetime-local"
                value={formData.endTime}
                onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none transition-colors ${
                  formErrors.endTime ? 'border-red-300' : 'border-gray-200 focus:border-blue-300'
                }`}
                style={{ fontFamily: 'Montserrat, sans-serif' }}
              />
              {formErrors.endTime && (
                <p className="mt-1 text-sm text-red-600" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                  {formErrors.endTime}
                </p>
              )}
            </div>

            {/* Notes */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                Ghi chú
              </label>
              <textarea
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-purple-300 resize-none"
                placeholder="Khách dặn làm nhanh..."
                rows="3"
                style={{ fontFamily: 'Montserrat, sans-serif' }}
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 p-6 border-t border-gray-200 sticky bottom-0 bg-white">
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
              className="px-6 py-2 bg-gradient-to-r from-indigo-300 to-purple-300 text-gray-800 font-medium rounded-xl hover:from-indigo-400 hover:to-purple-400 transition-all shadow-md"
              style={{ fontFamily: 'Montserrat, sans-serif' }}
            >
              Tạo lịch hẹn
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// Booking Detail Modal Component
function BookingDetailModal({ booking, onClose, onUpdateStatus, onDelete }) {
  const statusColor = STATUS_COLORS[booking.status];
  
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full animate-slide-up">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-2xl font-bold text-gray-800" style={{ fontFamily: 'Montserrat, sans-serif' }}>
            Chi tiết lịch hẹn
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <XIcon size={24} />
          </button>
        </div>

        <div className="p-6 space-y-4">
          {/* Status Badge */}
          <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full ${statusColor.bg} ${statusColor.text}`}>
            <CalendarIcon size={20} />
            <span className="font-semibold" style={{ fontFamily: 'Montserrat, sans-serif' }}>
              {statusColor.name}
            </span>
          </div>

          {/* Customer Info */}
          <div className="flex items-start gap-3">
            <UserIcon size={24} className="text-purple-500 mt-1" />
            <div>
              <div className="text-sm text-gray-600" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                Khách hàng
              </div>
              <div className="font-semibold text-gray-800" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                {booking.customer?.name || 'Khách vãng lai'}
              </div>
              {booking.customer?.phone && (
                <div className="text-sm text-gray-600" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                  {booking.customer.phone}
                </div>
              )}
            </div>
          </div>

          {/* Staff Info */}
          <div className="flex items-start gap-3">
            <UserIcon size={24} className="text-blue-500 mt-1" />
            <div>
              <div className="text-sm text-gray-600" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                Nhân viên
              </div>
              <div className="font-semibold text-gray-800" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                {booking.staff.name}
              </div>
            </div>
          </div>

          {/* Time */}
          <div className="flex items-start gap-3">
            <ClockIcon size={24} className="text-green-500 mt-1" />
            <div>
              <div className="text-sm text-gray-600" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                Thời gian
              </div>
              <div className="font-semibold text-gray-800" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                {new Date(booking.startTime).toLocaleString('vi-VN')}
              </div>
              <div className="text-sm text-gray-600" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                đến {new Date(booking.endTime).toLocaleString('vi-VN')}
              </div>
            </div>
          </div>

          {/* Notes */}
          {booking.notes && (
            <div className="flex items-start gap-3">
              <NoteIcon size={24} className="text-yellow-500 mt-1" />
              <div>
                <div className="text-sm text-gray-600" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                  Ghi chú
                </div>
                <div className="text-gray-800" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                  {booking.notes}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="p-6 border-t border-gray-200 space-y-3">
          {booking.status !== 'CANCELLED' && (
            <>
              {booking.status !== 'COMPLETED' && (
                <button
                  onClick={() => onUpdateStatus('COMPLETED')}
                  className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-green-500 text-white rounded-xl hover:bg-green-600 transition-colors"
                  style={{ fontFamily: 'Montserrat, sans-serif' }}
                >
                  <CheckCircleIcon size={20} weight="bold" />
                  Hoàn thành
                </button>
              )}
              <button
                onClick={() => onUpdateStatus('CANCELLED')}
                className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-yellow-500 text-white rounded-xl hover:bg-yellow-600 transition-colors"
                style={{ fontFamily: 'Montserrat, sans-serif' }}
              >
                <XCircleIcon size={20} weight="bold" />
                Hủy lịch
              </button>
            </>
          )}
          
          <button
            onClick={onDelete}
            className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-red-500 text-white rounded-xl hover:bg-red-600 transition-colors"
            style={{ fontFamily: 'Montserrat, sans-serif' }}
          >
            <TrashIcon size={20} weight="bold" />
            Xóa hẳn
          </button>
          
          <button
            onClick={onClose}
            className="w-full px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors"
            style={{ fontFamily: 'Montserrat, sans-serif' }}
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
}

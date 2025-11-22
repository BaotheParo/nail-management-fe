import axios from './axiousInstance';

const bookingAPI = {
  /**
   * Lấy danh sách lịch hẹn theo khoảng thời gian
   * @param {Object} params - { startDate, endDate, staffId, page, size }
   * @returns {Promise} API Response
   */
  getAll: async (params = {}) => {
    try {
      const response = await axios.get('/bookings', { params });
      return response;
    } catch (error) {
      console.error('Error fetching bookings:', error);
      throw error;
    }
  },

  /**
   * Lấy chi tiết một lịch hẹn theo ID
   * @param {number} id - Booking ID
   * @returns {Promise} API Response
   */
  getById: async (id) => {
    try {
      const response = await axios.get(`/bookings/${id}`);
      return response;
    } catch (error) {
      console.error(`Error fetching booking ${id}:`, error);
      throw error;
    }
  },

  /**
   * Tạo lịch hẹn mới
   * @param {Object} data - { customerId, staffId, startTime, endTime, notes }
   * @returns {Promise} API Response
   */
  create: async (data) => {
    try {
      const response = await axios.post('/bookings', data);
      return response;
    } catch (error) {
      console.error('Error creating booking:', error);
      throw error;
    }
  },

  /**
   * Cập nhật trạng thái lịch hẹn
   * @param {number} id - Booking ID
   * @param {Object} data - { status: 'COMPLETED' | 'CANCELLED' }
   * @returns {Promise} API Response
   */
  updateStatus: async (id, data) => {
    try {
      const response = await axios.put(`/bookings/${id}/status`, data);
      return response;
    } catch (error) {
      console.error(`Error updating booking ${id} status:`, error);
      throw error;
    }
  },

  /**
   * Xóa lịch hẹn (hard delete)
   * @param {number} id - Booking ID
   * @returns {Promise} API Response
   */
  delete: async (id) => {
    try {
      const response = await axios.delete(`/bookings/${id}`);
      return response;
    } catch (error) {
      console.error(`Error deleting booking ${id}:`, error);
      throw error;
    }
  },
};

export default bookingAPI;

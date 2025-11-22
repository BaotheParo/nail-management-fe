import axios from './axiousInstance';

const customerAPI = {
  /**
   * Lấy danh sách khách hàng với phân trang, tìm kiếm
   * @param {Object} params - { page, size, sort, search }
   * @returns {Promise} API Response
   */
  getAll: async (params = {}) => {
    try {
      const response = await axios.get('/customers', { params });
      return response;
    } catch (error) {
      console.error('Error fetching customers:', error);
      throw error;
    }
  },

  /**
   * Lấy chi tiết một khách hàng theo ID
   * @param {number} id - Customer ID
   * @returns {Promise} API Response
   */
  getById: async (id) => {
    try {
      const response = await axios.get(`/customers/${id}`);
      return response;
    } catch (error) {
      console.error(`Error fetching customer ${id}:`, error);
      throw error;
    }
  },

  /**
   * Tạo khách hàng mới
   * @param {Object} data - { name, phone, notes }
   * @returns {Promise} API Response
   */
  create: async (data) => {
    try {
      const response = await axios.post('/customers', data);
      return response;
    } catch (error) {
      console.error('Error creating customer:', error);
      throw error;
    }
  },

  /**
   * Cập nhật khách hàng
   * @param {number} id - Customer ID
   * @param {Object} data - { name, phone, notes }
   * @returns {Promise} API Response
   */
  update: async (id, data) => {
    try {
      const response = await axios.put(`/customers/${id}`, data);
      return response;
    } catch (error) {
      console.error(`Error updating customer ${id}:`, error);
      throw error;
    }
  },

  /**
   * Xóa khách hàng (soft delete)
   * @param {number} id - Customer ID
   * @returns {Promise} API Response
   */
  delete: async (id) => {
    try {
      const response = await axios.delete(`/customers/${id}`);
      return response;
    } catch (error) {
      console.error(`Error deleting customer ${id}:`, error);
      throw error;
    }
  },
};

export default customerAPI;

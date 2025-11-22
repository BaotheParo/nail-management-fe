import axios from './axiousInstance';

const serviceAPI = {
  /**
   * Lấy danh sách dịch vụ với phân trang, tìm kiếm, lọc
   * @param {Object} params - { page, size, sort, search, category }
   * @returns {Promise} API Response
   */
  getAll: async (params = {}) => {
    try {
      const response = await axios.get('/service-items', { params });
      return response;
    } catch (error) {
      console.error('Error fetching services:', error);
      throw error;
    }
  },

  /**
   * Lấy chi tiết một dịch vụ theo ID
   * @param {number} id - Service Item ID
   * @returns {Promise} API Response
   */
  getById: async (id) => {
    try {
      const response = await axios.get(`/service-items/${id}`);
      return response;
    } catch (error) {
      console.error(`Error fetching service ${id}:`, error);
      throw error;
    }
  },

  /**
   * Tạo dịch vụ mới
   * @param {Object} data - { name, basePrice, category }
   * @returns {Promise} API Response
   */
  create: async (data) => {
    try {
      const response = await axios.post('/service-items', data);
      return response;
    } catch (error) {
      console.error('Error creating service:', error);
      throw error;
    }
  },

  /**
   * Cập nhật dịch vụ
   * @param {number} id - Service Item ID
   * @param {Object} data - { name, basePrice, category }
   * @returns {Promise} API Response
   */
  update: async (id, data) => {
    try {
      const response = await axios.put(`/service-items/${id}`, data);
      return response;
    } catch (error) {
      console.error(`Error updating service ${id}:`, error);
      throw error;
    }
  },

  /**
   * Xóa dịch vụ (soft delete)
   * @param {number} id - Service Item ID
   * @returns {Promise} API Response
   */
  delete: async (id) => {
    try {
      const response = await axios.delete(`/service-items/${id}`);
      return response;
    } catch (error) {
      console.error(`Error deleting service ${id}:`, error);
      throw error;
    }
  },
};

export default serviceAPI;

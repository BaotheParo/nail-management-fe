import axios from './axiousInstance';

const serviceItemAPI = {
  /**
   * Lấy danh sách service items (dịch vụ)
   * @param {Object} params - { search, category, page, size }
   * @returns {Promise} API Response
   */
  getAll: async (params = {}) => {
    try {
      const response = await axios.get('/service-items', { params });
      return response;
    } catch (error) {
      console.error('Error fetching service items:', error);
      throw error;
    }
  },

  /**
   * Lấy chi tiết một service item theo ID
   * @param {number} id - Service Item ID
   * @returns {Promise} API Response
   */
  getById: async (id) => {
    try {
      const response = await axios.get(`/service-items/${id}`);
      return response;
    } catch (error) {
      console.error(`Error fetching service item ${id}:`, error);
      throw error;
    }
  },
};

export default serviceItemAPI;

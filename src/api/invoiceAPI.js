import axios from './axiousInstance';

const invoiceAPI = {
  /**
   * Lấy danh sách hóa đơn
   * @param {Object} params - { page, size, search, startDate, endDate }
   * @returns {Promise} API Response
   */
  getAll: async (params = {}) => {
    try {
      const response = await axios.get('/invoices', { params });
      return response;
    } catch (error) {
      console.error('Error fetching invoices:', error);
      throw error;
    }
  },

  /**
   * Lấy chi tiết một hóa đơn theo ID
   * @param {number} id - Invoice ID
   * @returns {Promise} API Response
   */
  getById: async (id) => {
    try {
      const response = await axios.get(`/invoices/${id}`);
      return response;
    } catch (error) {
      console.error(`Error fetching invoice ${id}:`, error);
      throw error;
    }
  },

  /**
   * Tạo hóa đơn mới (POS)
   * @param {Object} data - InvoiceRequestDTO
   * @returns {Promise} API Response
   */
  create: async (data) => {
    try {
      const response = await axios.post('/invoices', data);
      return response;
    } catch (error) {
      console.error('Error creating invoice:', error);
      throw error;
    }
  },

  /**
   * Xóa hóa đơn
   * @param {number} id - Invoice ID
   * @returns {Promise} API Response
   */
  delete: async (id) => {
    try {
      const response = await axios.delete(`/invoices/${id}`);
      return response;
    } catch (error) {
      console.error(`Error deleting invoice ${id}:`, error);
      throw error;
    }
  },
};

export default invoiceAPI;

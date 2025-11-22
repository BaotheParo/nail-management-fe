import axiosInstance from './axiousInstance';

const expenseAPI = {
  /**
   * Get all expenses with optional filters
   * @param {Object} params - Query parameters
   * @param {string} params.startDate - Start date (YYYY-MM-DD)
   * @param {string} params.endDate - End date (YYYY-MM-DD)
   * @param {number} params.page - Page number (default: 0)
   * @param {number} params.size - Page size (default: 10)
   * @returns {Promise} Response with expenses data
   */
  getAll: async (params = {}) => {
    const response = await axiosInstance.get('/expenses', { params });
    return response;
  },

  /**
   * Get expense by ID
   * @param {number} id - Expense ID
   * @returns {Promise} Response with expense data
   */
  getById: async (id) => {
    const response = await axiosInstance.get(`/expenses/${id}`);
    return response;
  },

  /**
   * Create new expense
   * @param {Object} expenseData - Expense data
   * @param {string} expenseData.description - Expense description
   * @param {number} expenseData.amount - Expense amount
   * @param {string} expenseData.expenseDate - Expense date (YYYY-MM-DD)
   * @param {string} expenseData.category - Expense category
   * @param {number} expenseData.staffId - Staff ID who made the expense
   * @returns {Promise} Response with created expense
   */
  create: async (expenseData) => {
    const response = await axiosInstance.post('/expenses', expenseData);
    return response;
  },

  /**
   * Update expense
   * @param {number} id - Expense ID
   * @param {Object} expenseData - Updated expense data
   * @returns {Promise} Response with updated expense
   */
  update: async (id, expenseData) => {
    const response = await axiosInstance.put(`/expenses/${id}`, expenseData);
    return response;
  },

  /**
   * Delete expense
   * @param {number} id - Expense ID
   * @returns {Promise} Response
   */
  delete: async (id) => {
    const response = await axiosInstance.delete(`/expenses/${id}`);
    return response;
  },
};

export default expenseAPI;

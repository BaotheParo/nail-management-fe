import axios from './axiousInstance';

const staffAPI = {
  /**
   * Lấy danh sách tất cả nhân viên (cho dropdown filter)
   * @returns {Promise} API Response
   */
  getAll: async () => {
    try {
      const response = await axios.get('/staff');
      return response;
    } catch (error) {
      console.error('Error fetching staff:', error);
      throw error;
    }
  },
};

export default staffAPI;

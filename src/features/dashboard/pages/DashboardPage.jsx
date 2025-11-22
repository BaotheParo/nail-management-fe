import React, { useState, useEffect, useCallback } from 'react';
import {
  ChartLineIcon,
  CurrencyDollarIcon,
  TrendUpIcon,
  TrendDownIcon,
  ReceiptIcon,
  CalendarIcon,
  UserPlusIcon,
  UsersIcon,
  SparkleIcon,
  TrophyIcon,
  WarningIcon,
  CheckCircleIcon,
} from '@phosphor-icons/react';
import { Bar, Pie } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import axiosInstance from '../../../api/axiousInstance';
import Loader from '../../../components/Loader';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

// Quick filter presets
const QUICK_FILTERS = [
  { label: 'Hôm nay', value: 'today' },
  { label: 'Tuần này', value: 'thisWeek' },
  { label: 'Tháng này', value: 'thisMonth' },
];

export default function DashboardPage() {
  const [loading, setLoading] = useState(true);
  
  // Filter states
  const [quickFilter, setQuickFilter] = useState('thisMonth');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  
  // TẦNG 1: KPI Summary
  const [kpiSummary, setKpiSummary] = useState({
    totalRevenue: 0,
    totalExpenses: 0,
    netProfit: 0,
    totalInvoices: 0,
    newCustomers: 0,
  });
  
  // TẦNG 2: Reconciliation data
  const [reconciliationData, setReconciliationData] = useState({
    expenseSharePerStaff: 0,
    details: [],
  });
  
  // TẦNG 3: Charts data
  const [staffRevenueChartData, setStaffRevenueChartData] = useState(null);
  const [servicesChartData, setServicesChartData] = useState(null);
  
  // TẦNG 4: Top Customers
  const [topCustomers, setTopCustomers] = useState([]);

  // Calculate date range based on quick filter
  const calculateDateRange = useCallback((filterValue) => {
    const today = new Date();
    let start, end;

    switch (filterValue) {
      case 'today':
        start = end = today.toISOString().split('T')[0];
        break;
      case 'thisWeek': {
        const firstDayOfWeek = new Date(today);
        firstDayOfWeek.setDate(today.getDate() - today.getDay());
        start = firstDayOfWeek.toISOString().split('T')[0];
        end = today.toISOString().split('T')[0];
        break;
      }
      case 'thisMonth':
      default:
        start = new Date(today.getFullYear(), today.getMonth(), 1).toISOString().split('T')[0];
        end = today.toISOString().split('T')[0];
        break;
    }

    return { start, end };
  }, []);

  // Fetch all dashboard data
  const fetchAllData = useCallback(async () => {
    if (!startDate || !endDate) return;

    try {
      setLoading(true);
      
      const params = {
        startDate: startDate,
        endDate: endDate,
      };

      // Call all 4 APIs in parallel
      const [kpiRes, reconciliationRes, topServicesRes, topCustomersRes] = await Promise.all([
        axiosInstance.get('/reports/kpi-summary', { params }),
        axiosInstance.get('/reports/reconciliation', { params }),
        axiosInstance.get('/reports/top-services', { params: { ...params, limit: 5 } }),
        axiosInstance.get('/reports/top-customers', { params: { ...params, limit: 10 } }),
      ]);

      console.log('KPI Response:', kpiRes);
      console.log('Reconciliation Response:', reconciliationRes);
      console.log('Top Services Response:', topServicesRes);
      console.log('Top Customers Response:', topCustomersRes);

      // Extract data from response wrapper
      const kpiData = kpiRes.data || kpiRes;
      const reconciliationData = reconciliationRes.data || reconciliationRes;
      const servicesData = topServicesRes.data || topServicesRes;
      const customersData = topCustomersRes.data || topCustomersRes;

      // TẦNG 1: Set KPI Summary
      setKpiSummary({
        totalRevenue: kpiData.totalRevenue || 0,
        totalExpenses: kpiData.totalExpenses || 0,
        netProfit: kpiData.netProfit || 0,
        totalInvoices: kpiData.totalInvoices || 0,
        newCustomers: kpiData.newCustomers || 0,
      });

      // TẦNG 2: Set Reconciliation data
      setReconciliationData({
        expenseSharePerStaff: reconciliationData.expenseSharePerStaff || 0,
        details: Array.isArray(reconciliationData.details) ? reconciliationData.details : [],
      });

      // TẦNG 3: Process charts
      const staffDetails = Array.isArray(reconciliationData.details) ? reconciliationData.details : [];
      processStaffRevenueChart(staffDetails);
      
      // Handle servicesData - should be array now
      const servicesArray = Array.isArray(servicesData) ? servicesData : [];
      processServicesChart(servicesArray);

      // TẦNG 4: Set Top Customers
      const customersArray = Array.isArray(customersData) ? customersData : [];
      setTopCustomers(customersArray);

    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      console.error('Error details:', error.response?.data);
      console.error('Error status:', error.response?.status);
      
      // Show alert to user
      alert(`Lỗi tải dữ liệu Dashboard:\n${error.response?.data?.message || error.message}\n\nVui lòng kiểm tra:\n1. Backend có đang chạy?\n2. Các API /reports/* có tồn tại?\n3. Kiểm tra Console (F12) để xem chi tiết`);
      
      // Reset all data on error
      setKpiSummary({
        totalRevenue: 0,
        totalExpenses: 0,
        netProfit: 0,
        totalInvoices: 0,
        newCustomers: 0,
      });
      setReconciliationData({ expenseSharePerStaff: 0, details: [] });
      setTopCustomers([]);
    } finally {
      setLoading(false);
    }
  }, [startDate, endDate]);

  // Process staff revenue bar chart
  const processStaffRevenueChart = (staffDetails) => {
    if (!staffDetails || staffDetails.length === 0) {
      setStaffRevenueChartData(null);
      return;
    }

    const staffNames = staffDetails.map(s => s.staffName || 'N/A');
    const revenueValues = staffDetails.map(s => s.revenueGenerated || 0);

    setStaffRevenueChartData({
      labels: staffNames,
      datasets: [
        {
          label: 'Doanh thu tạo ra',
          data: revenueValues,
          backgroundColor: 'rgba(147, 51, 234, 0.8)',
          borderColor: 'rgba(147, 51, 234, 1)',
          borderWidth: 2,
        },
      ],
    });
  };

  // Process top services pie chart
  const processServicesChart = (services) => {
    if (!Array.isArray(services) || services.length === 0) {
      console.log('Services data is not valid array:', services);
      setServicesChartData(null);
      return;
    }

    const serviceNames = services.map(s => s.serviceName || s.name || 'N/A');
    const usageCounts = services.map(s => s.usageCount || s.count || 0);

    setServicesChartData({
      labels: serviceNames,
      datasets: [
        {
          data: usageCounts,
          backgroundColor: [
            'rgba(255, 99, 132, 0.8)',
            'rgba(54, 162, 235, 0.8)',
            'rgba(255, 206, 86, 0.8)',
            'rgba(75, 192, 192, 0.8)',
            'rgba(153, 102, 255, 0.8)',
          ],
          borderColor: [
            'rgba(255, 99, 132, 1)',
            'rgba(54, 162, 235, 1)',
            'rgba(255, 206, 86, 1)',
            'rgba(75, 192, 192, 1)',
            'rgba(153, 102, 255, 1)',
          ],
          borderWidth: 2,
        },
      ],
    });
  };

  // Apply quick filter
  const handleQuickFilter = (filterValue) => {
    setQuickFilter(filterValue);
    const { start, end } = calculateDateRange(filterValue);
    setStartDate(start);
    setEndDate(end);
  };

  // Initialize with "thisMonth"
  useEffect(() => {
    const { start, end } = calculateDateRange('thisMonth');
    setStartDate(start);
    setEndDate(end);
  }, [calculateDateRange]);

  // Fetch data when dates change
  useEffect(() => {
    if (startDate && endDate) {
      fetchAllData();
    }
  }, [startDate, endDate, fetchAllData]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader />
      </div>
    );
  }

  return (
    <div className="p-8 bg-gradient-to-br from-rose-50 via-purple-50 to-sky-50 min-h-screen">
      <div className="max-w-[1800px] mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2" style={{ fontFamily: 'Montserrat, sans-serif' }}>
            📊 Dashboard - Thống kê Tổng quan
          </h1>
          <p className="text-gray-600" style={{ fontFamily: 'Montserrat, sans-serif' }}>
            KPI, Đối soát nhân viên, Top dịch vụ & Khách hàng VIP
          </p>
        </div>

        {/* ============ TẦNG 1: BỘ LỌC & KPI SUMMARY ============ */}
        
        {/* Filter Bar */}
        <div className="bg-white rounded-2xl shadow-xl p-6 mb-6">
          <div className="flex items-center gap-2 mb-4">
            <CalendarIcon size={20} className="text-purple-600" />
            <h2 className="text-lg font-bold text-gray-800" style={{ fontFamily: 'Montserrat, sans-serif' }}>
              Bộ lọc thời gian
            </h2>
          </div>

          {/* Quick filters */}
          <div className="flex flex-wrap gap-3 mb-4">
            {QUICK_FILTERS.map(filter => (
              <button
                key={filter.value}
                onClick={() => handleQuickFilter(filter.value)}
                className={`px-4 py-2 rounded-xl font-medium transition-all ${
                  quickFilter === filter.value
                    ? 'bg-gradient-to-r from-purple-300 to-pink-300 text-gray-800 shadow-md'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
                style={{ fontFamily: 'Montserrat, sans-serif' }}
              >
                {filter.label}
              </button>
            ))}
          </div>

          {/* Date range picker */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                Từ ngày
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => {
                  setStartDate(e.target.value);
                  setQuickFilter('');
                }}
                className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500"
                style={{ fontFamily: 'Montserrat, sans-serif' }}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                Đến ngày
              </label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => {
                  setEndDate(e.target.value);
                  setQuickFilter('');
                }}
                className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500"
                style={{ fontFamily: 'Montserrat, sans-serif' }}
              />
            </div>
            <div className="flex items-end">
              <button
                onClick={fetchAllData}
                className="w-full px-6 py-2 bg-gradient-to-r from-emerald-300 to-teal-300 text-gray-800 font-bold rounded-xl hover:from-emerald-400 hover:to-teal-400 transition-all shadow-md"
                style={{ fontFamily: 'Montserrat, sans-serif' }}
              >
                <CalendarIcon size={20} className="inline mr-2" />
                Lấy dữ liệu
              </button>
            </div>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-6">
          {/* Card 1: Total Revenue */}
          <div className="bg-gradient-to-br from-emerald-300 to-teal-400 rounded-2xl shadow-lg p-6 text-gray-800">
            <div className="flex items-center justify-between mb-4">
              <CurrencyDollarIcon size={40} weight="fill" />
              <TrendUpIcon size={32} weight="bold" />
            </div>
            <h3 className="text-sm font-medium mb-2 opacity-90" style={{ fontFamily: 'Montserrat, sans-serif' }}>
              Tổng Doanh Thu
            </h3>
            <p className="text-2xl font-bold" style={{ fontFamily: 'Montserrat, sans-serif' }}>
              {kpiSummary.totalRevenue.toLocaleString()}đ
            </p>
          </div>

          {/* Card 2: Total Expenses */}
          <div className="bg-gradient-to-br from-rose-300 to-red-400 rounded-2xl shadow-lg p-6 text-gray-800">
            <div className="flex items-center justify-between mb-4">
              <TrendDownIcon size={40} weight="fill" />
              <CurrencyDollarIcon size={32} weight="bold" />
            </div>
            <h3 className="text-sm font-medium mb-2 opacity-90" style={{ fontFamily: 'Montserrat, sans-serif' }}>
              Tổng Chi Phí
            </h3>
            <p className="text-2xl font-bold" style={{ fontFamily: 'Montserrat, sans-serif' }}>
              {kpiSummary.totalExpenses.toLocaleString()}đ
            </p>
          </div>

          {/* Card 3: Net Profit */}
          <div className={`bg-gradient-to-br rounded-2xl shadow-lg p-6 text-gray-800 ${
            kpiSummary.netProfit >= 0 ? 'from-sky-300 to-blue-400' : 'from-amber-300 to-orange-400'
          }`}>
            <div className="flex items-center justify-between mb-4">
              <ChartLineIcon size={40} weight="fill" />
              {kpiSummary.netProfit >= 0 ? (
                <TrendUpIcon size={32} weight="bold" />
              ) : (
                <TrendDownIcon size={32} weight="bold" />
              )}
            </div>
            <h3 className="text-sm font-medium mb-2 opacity-90" style={{ fontFamily: 'Montserrat, sans-serif' }}>
              Lợi Nhuận
            </h3>
            <p className="text-2xl font-bold" style={{ fontFamily: 'Montserrat, sans-serif' }}>
              {kpiSummary.netProfit.toLocaleString()}đ
            </p>
          </div>

          {/* Card 4: Total Invoices */}
          <div className="bg-gradient-to-br from-purple-300 to-violet-400 rounded-2xl shadow-lg p-6 text-gray-800">
            <div className="flex items-center justify-between mb-4">
              <ReceiptIcon size={40} weight="fill" />
              <ChartLineIcon size={32} weight="bold" />
            </div>
            <h3 className="text-sm font-medium mb-2 opacity-90" style={{ fontFamily: 'Montserrat, sans-serif' }}>
              Tổng Đơn
            </h3>
            <p className="text-2xl font-bold" style={{ fontFamily: 'Montserrat, sans-serif' }}>
              {kpiSummary.totalInvoices}
            </p>
          </div>

          {/* Card 5: New Customers */}
          <div className="bg-gradient-to-br from-pink-300 to-rose-400 rounded-2xl shadow-lg p-6 text-gray-800">
            <div className="flex items-center justify-between mb-4">
              <UserPlusIcon size={40} weight="fill" />
              <UsersIcon size={32} weight="bold" />
            </div>
            <h3 className="text-sm font-medium mb-2 opacity-90" style={{ fontFamily: 'Montserrat, sans-serif' }}>
              Khách Mới
            </h3>
            <p className="text-2xl font-bold" style={{ fontFamily: 'Montserrat, sans-serif' }}>
              {kpiSummary.newCustomers}
            </p>
          </div>
        </div>

        {/* ============ TẦNG 2: RECONCILIATION (QUAN TRỌNG NHẤT) ============ */}
        
        <div className="bg-white rounded-2xl shadow-xl p-6 mb-6">
          <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2" style={{ fontFamily: 'Montserrat, sans-serif' }}>
            ⚖️ Báo cáo Đối soát & Chia sẻ Chi phí
          </h3>
          
          {/* Expense Share Per Staff Header */}
          {reconciliationData.expenseSharePerStaff > 0 && (
            <div className="bg-gradient-to-r from-yellow-100 to-orange-100 border-l-4 border-orange-500 p-4 mb-4 rounded-lg">
              <p className="text-lg font-bold text-gray-800" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                💡 Mức chi phí chia sẻ mỗi nhân viên: <span className="text-orange-700">{reconciliationData.expenseSharePerStaff.toLocaleString()}đ</span>
              </p>
            </div>
          )}
          
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gradient-to-r from-purple-100 to-pink-100">
                  <th className="px-4 py-3 text-left text-sm font-bold text-gray-700" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                    Nhân viên
                  </th>
                  <th className="px-4 py-3 text-right text-sm font-bold text-gray-700" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                    Doanh thu tạo ra
                  </th>
                  <th className="px-4 py-3 text-right text-sm font-bold text-gray-700" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                    Đã ứng chi
                  </th>
                  <th className="px-4 py-3 text-right text-sm font-bold text-gray-700" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                    Cân đối
                  </th>
                  <th className="px-4 py-3 text-center text-sm font-bold text-gray-700" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                    Trạng thái
                  </th>
                </tr>
              </thead>
              <tbody>
                {reconciliationData.details.length > 0 ? (
                  reconciliationData.details.map((staff, index) => {
                    const isPositive = (staff.finalBalance || 0) > 0;
                    const isNegative = (staff.finalBalance || 0) < 0;
                    
                    return (
                      <tr 
                        key={staff.staffId || index} 
                        className={`${index % 2 === 0 ? 'bg-gray-50' : 'bg-white'} hover:bg-purple-50 transition-colors`}
                      >
                        <td className="px-4 py-3 text-sm text-gray-800" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                          <div className="flex items-center gap-2">
                            <UsersIcon size={16} className="text-purple-500" />
                            {staff.staffName || 'N/A'}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-right text-sm text-green-600 font-medium" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                          {(staff.revenueGenerated || 0).toLocaleString()}đ
                        </td>
                        <td className="px-4 py-3 text-right text-sm text-red-600 font-medium" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                          {(staff.expensePaid || 0).toLocaleString()}đ
                        </td>
                        <td className="px-4 py-3 text-right text-sm font-bold text-purple-700" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                          {(staff.finalBalance || 0).toLocaleString()}đ
                        </td>
                        <td className="px-4 py-3 text-center">
                          {isPositive && (
                            <span className="inline-flex items-center gap-1 px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                              <CheckCircleIcon size={14} />
                              Tiệm trả lại NV
                            </span>
                          )}
                          {isNegative && (
                            <span className="inline-flex items-center gap-1 px-3 py-1 bg-red-100 text-red-700 rounded-full text-xs font-medium" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                              <WarningIcon size={14} />
                              NV nộp thêm
                            </span>
                          )}
                          {!isPositive && !isNegative && (
                            <span className="inline-flex items-center gap-1 px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-xs font-medium" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                              Cân bằng
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan="5" className="px-4 py-8 text-center text-gray-500" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                      Không có dữ liệu
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* ============ TẦNG 3: BIỂU ĐỒ PHÂN TÍCH ============ */}
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Staff Revenue Chart */}
          <div className="bg-white rounded-2xl shadow-xl p-6">
            <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2" style={{ fontFamily: 'Montserrat, sans-serif' }}>
              📊 Hiệu suất Nhân viên (Best Sellers)
            </h3>
            {staffRevenueChartData && staffRevenueChartData.labels.length > 0 ? (
              <Bar
                data={staffRevenueChartData}
                options={{
                  responsive: true,
                  maintainAspectRatio: true,
                  plugins: {
                    legend: {
                      position: 'bottom',
                      labels: { font: { family: 'Montserrat' } },
                    },
                    tooltip: {
                      callbacks: {
                        label: (context) => {
                          const value = context.parsed.y || 0;
                          return `Doanh thu: ${value.toLocaleString()}đ`;
                        },
                      },
                    },
                  },
                  scales: {
                    y: {
                      beginAtZero: true,
                      ticks: {
                        callback: (value) => value.toLocaleString() + 'đ',
                        font: { family: 'Montserrat' },
                      },
                    },
                    x: {
                      ticks: { font: { family: 'Montserrat' } },
                    },
                  },
                }}
              />
            ) : (
              <p className="text-gray-500 text-center py-8" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                Không có dữ liệu
              </p>
            )}
          </div>

          {/* Top Services Pie Chart */}
          <div className="bg-white rounded-2xl shadow-xl p-6">
            <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2" style={{ fontFamily: 'Montserrat, sans-serif' }}>
              🍰 Top Dịch vụ (Hot Services)
            </h3>
            {servicesChartData && servicesChartData.labels.length > 0 ? (
              <Pie
                data={servicesChartData}
                options={{
                  responsive: true,
                  maintainAspectRatio: true,
                  plugins: {
                    legend: {
                      position: 'bottom',
                      labels: { font: { family: 'Montserrat' } },
                    },
                    tooltip: {
                      callbacks: {
                        label: (context) => {
                          const label = context.label || '';
                          const value = context.parsed || 0;
                          return `${label}: ${value} lần`;
                        },
                      },
                    },
                  },
                }}
              />
            ) : (
              <p className="text-gray-500 text-center py-8" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                Không có dữ liệu
              </p>
            )}
          </div>
        </div>

        {/* ============ TẦNG 4: TOP CUSTOMERS VIP ============ */}
        
        <div className="bg-white rounded-2xl shadow-xl p-6">
          <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2" style={{ fontFamily: 'Montserrat, sans-serif' }}>
            <TrophyIcon size={24} className="text-yellow-500" weight="fill" />
            Top Khách hàng Chi Tiêu Cao Nhất
          </h3>
          
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gradient-to-r from-yellow-100 to-orange-100">
                  <th className="px-4 py-3 text-center text-sm font-bold text-gray-700" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                    Hạng
                  </th>
                  <th className="px-4 py-3 text-left text-sm font-bold text-gray-700" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                    Khách hàng
                  </th>
                  <th className="px-4 py-3 text-center text-sm font-bold text-gray-700" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                    Số điện thoại
                  </th>
                  <th className="px-4 py-3 text-right text-sm font-bold text-gray-700" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                    Tổng chi tiêu
                  </th>
                </tr>
              </thead>
              <tbody>
                {topCustomers.length > 0 ? (
                  topCustomers.map((customer, index) => (
                    <tr 
                      key={customer.customerId || index} 
                      className={`${index % 2 === 0 ? 'bg-gray-50' : 'bg-white'} hover:bg-yellow-50 transition-colors`}
                    >
                      <td className="px-4 py-3 text-center" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                        {index === 0 && <span className="text-2xl">🥇</span>}
                        {index === 1 && <span className="text-2xl">🥈</span>}
                        {index === 2 && <span className="text-2xl">🥉</span>}
                        {index > 2 && <span className="text-sm font-bold text-gray-600">#{index + 1}</span>}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-800" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                        <div className="flex items-center gap-2">
                          <SparkleIcon size={16} className="text-yellow-500" />
                          {customer.customerName || 'N/A'}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-center text-sm text-gray-700" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                        {customer.phone || 'N/A'}
                      </td>
                      <td className="px-4 py-3 text-right text-sm font-bold text-orange-600" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                        {(customer.totalSpent || 0).toLocaleString()}đ
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="4" className="px-4 py-8 text-center text-gray-500" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                      Không có dữ liệu
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

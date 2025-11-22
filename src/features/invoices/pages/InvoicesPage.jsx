import React, { useState, useEffect } from 'react';
import {
  MagnifyingGlassIcon,
  PlusIcon,
  MinusIcon,
  TrashIcon,
  UserIcon,
  CurrencyDollarIcon,
  CheckCircleIcon,
  XCircleIcon,
  ReceiptIcon,
} from '@phosphor-icons/react';
import serviceItemAPI from '../../../api/serviceItemAPI';
import customerAPI from '../../../api/customerAPI';
import staffAPI from '../../../api/staffAPI';
import invoiceAPI from '../../../api/invoiceAPI';
import Loader from '../../../components/Loader';
import InvoiceQRModal from '../components/InvoiceQRModal';

// Payment methods
const PAYMENT_METHODS = ['Tiền mặt', 'Chuyển khoản', 'Thẻ'];

// Service categories
const CATEGORIES = ['Tất cả', 'Nails', 'Lông mi', 'Waxing', 'Khác'];

export default function InvoicesPage() {
  // Data states
  const [serviceItems, setServiceItems] = useState([]);
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Search states
  const [serviceSearch, setServiceSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('Tất cả');
  const [customerSearch, setCustomerSearch] = useState('');
  const [customerSearchResults, setCustomerSearchResults] = useState([]);
  
  // Invoice states
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [cart, setCart] = useState([]); // Array of cart items
  const [discountAmount, setDiscountAmount] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState('Tiền mặt');
  
  // UI states
  const [notification, setNotification] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [createdInvoice, setCreatedInvoice] = useState(null); // For QR Modal

  // Load service items and staff on mount
  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const [servicesRes, staffRes] = await Promise.all([
          serviceItemAPI.getAll({ size: '100' }),
          staffAPI.getAll(),
        ]);
        
        if (servicesRes.success) {
          setServiceItems(servicesRes.data || []);
        }
        if (staffRes.success) {
          setStaff(staffRes.data || []);
        }
      } catch (err) {
        console.error('Error loading data:', err);
        showNotification('Không thể tải dữ liệu', 'error');
      } finally {
        setLoading(false);
      }
    };
    
    loadData();
  }, []);

  // Search customers
  useEffect(() => {
    const searchCustomers = async () => {
      if (customerSearch.length < 2) {
        setCustomerSearchResults([]);
        return;
      }
      
      try {
        const response = await customerAPI.getAll({
          search: customerSearch,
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
  }, [customerSearch]);

  // Show notification
  const showNotification = (message, type = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 4000);
  };

  // Add service to cart
  const handleAddService = (service) => {
    const newItem = {
      id: Date.now(), // Unique ID for cart item
      serviceId: service.serviceItemId,
      serviceName: service.name,
      itemPrice: service.basePrice,
      revenueSplits: [], // Empty splits initially
      errors: {},
    };
    
    setCart([...cart, newItem]);
    showNotification(`Đã thêm "${service.name}"`, 'success');
  };

  // Remove item from cart
  const handleRemoveItem = (itemId) => {
    setCart(cart.filter(item => item.id !== itemId));
  };

  // Update item price
  const handleUpdateItemPrice = (itemId, newPrice) => {
    setCart(cart.map(item => {
      if (item.id === itemId) {
        return { 
          ...item, 
          itemPrice: parseFloat(newPrice) || 0,
          errors: { ...item.errors, price: null }
        };
      }
      return item;
    }));
  };

  // Add revenue split to item
  const handleAddSplit = (itemId) => {
    setCart(cart.map(item => {
      if (item.id === itemId) {
        const newSplit = {
          id: Date.now(),
          staffId: staff.length > 0 ? staff[0].staffId : null,
          revenueAmount: 0,
        };
        return { 
          ...item, 
          revenueSplits: [...item.revenueSplits, newSplit],
          errors: { ...item.errors, splits: null }
        };
      }
      return item;
    }));
  };

  // Remove revenue split
  const handleRemoveSplit = (itemId, splitId) => {
    setCart(cart.map(item => {
      if (item.id === itemId) {
        return { 
          ...item, 
          revenueSplits: item.revenueSplits.filter(s => s.id !== splitId) 
        };
      }
      return item;
    }));
  };

  // Update split staff
  const handleUpdateSplitStaff = (itemId, splitId, staffId) => {
    setCart(cart.map(item => {
      if (item.id === itemId) {
        return {
          ...item,
          revenueSplits: item.revenueSplits.map(split => 
            split.id === splitId ? { ...split, staffId: parseInt(staffId) } : split
          ),
        };
      }
      return item;
    }));
  };

  // Update split amount
  const handleUpdateSplitAmount = (itemId, splitId, amount) => {
    setCart(cart.map(item => {
      if (item.id === itemId) {
        return {
          ...item,
          revenueSplits: item.revenueSplits.map(split => 
            split.id === splitId ? { ...split, revenueAmount: parseFloat(amount) || 0 } : split
          ),
        };
      }
      return item;
    }));
  };

  // Validate cart before submit
  const validateCart = () => {
    let isValid = true;
    const updatedCart = cart.map(item => {
      const errors = {};
      
      // Check if item has at least 1 split
      if (item.revenueSplits.length === 0) {
        errors.splits = 'Phải có ít nhất 1 người làm dịch vụ này';
        isValid = false;
      } else {
        // Check if total split equals item price
        const totalSplit = item.revenueSplits.reduce((sum, split) => sum + split.revenueAmount, 0);
        if (Math.abs(totalSplit - item.itemPrice) > 0.01) {
          errors.splits = `Tổng bẻ giá (${totalSplit.toLocaleString()}đ) phải bằng giá dịch vụ (${item.itemPrice.toLocaleString()}đ)`;
          isValid = false;
        }
      }
      
      return { ...item, errors };
    });
    
    setCart(updatedCart);
    return isValid;
  };

  // Calculate totals
  const subTotal = cart.reduce((sum, item) => sum + item.itemPrice, 0);
  const finalAmount = Math.max(0, subTotal - discountAmount);

  // Submit invoice
  const handleSubmit = async () => {
    // Validate cart
    if (cart.length === 0) {
      showNotification('Hóa đơn phải có ít nhất 1 dịch vụ', 'error');
      return;
    }
    
    if (!validateCart()) {
      showNotification('Vui lòng kiểm tra lại thông tin bẻ giá', 'error');
      return;
    }
    
    if (discountAmount > subTotal) {
      showNotification('Giảm giá không thể lớn hơn tổng tiền dịch vụ', 'error');
      return;
    }
    
    // Prepare request data
    const requestData = {
      customerId: selectedCustomer?.customerId || null,
      discountAmount: discountAmount,
      paymentMethod: paymentMethod,
      items: cart.map(item => ({
        serviceId: item.serviceId,
        itemPrice: item.itemPrice,
        revenueSplits: item.revenueSplits.map(split => ({
          staffId: split.staffId,
          revenueAmount: split.revenueAmount,
        })),
      })),
    };
    
    console.log('Submitting invoice:', requestData);
    
    setSubmitting(true);
    try {
      const response = await invoiceAPI.create(requestData);
      
      if (response.success) {
        showNotification(response.message || 'Tạo hóa đơn thành công', 'success');
        
        // Show QR Modal with invoice data
        setCreatedInvoice(response.data);
        
        // Reset form
        setCart([]);
        setSelectedCustomer(null);
        setDiscountAmount(0);
        setCustomerSearch('');
        
        console.log('Invoice created:', response.data);
      }
    } catch (err) {
      console.error('Error creating invoice:', err);
      
      if (err.response?.status === 400) {
        // Validation errors
        const errors = err.response?.data?.errors;
        if (errors && typeof errors === 'object') {
          const errorMessages = Object.values(errors).join(', ');
          showNotification(`Lỗi: ${errorMessages}`, 'error');
        } else {
          showNotification(err.response?.data?.message || 'Dữ liệu không hợp lệ', 'error');
        }
      } else if (err.response?.status === 404) {
        showNotification(err.response?.data?.message || 'Không tìm thấy dữ liệu', 'error');
      } else {
        showNotification(err.response?.data?.message || 'Có lỗi xảy ra', 'error');
      }
    } finally {
      setSubmitting(false);
    }
  };

  // Filter services
  const filteredServices = serviceItems.filter(service => {
    const matchSearch = !serviceSearch || 
      service.name.toLowerCase().includes(serviceSearch.toLowerCase());
    const matchCategory = categoryFilter === 'Tất cả' || service.category === categoryFilter;
    return matchSearch && matchCategory && service.status === 'ACTIVE';
  });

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
            💰 Tạo Hóa đơn (POS)
          </h1>
          <p className="text-gray-600" style={{ fontFamily: 'Montserrat, sans-serif' }}>
            Chọn dịch vụ, bẻ giá và thanh toán nhanh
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

        {/* 3-Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* COLUMN 1: Service Items */}
          <div className="lg:col-span-1">
            <ServiceColumn
              services={filteredServices}
              search={serviceSearch}
              setSearch={setServiceSearch}
              category={categoryFilter}
              setCategory={setCategoryFilter}
              onAddService={handleAddService}
            />
          </div>

          {/* COLUMN 2: Cart & Revenue Splits */}
          <div className="lg:col-span-1">
            <CartColumn
              cart={cart}
              staff={staff}
              selectedCustomer={selectedCustomer}
              setSelectedCustomer={setSelectedCustomer}
              customerSearch={customerSearch}
              setCustomerSearch={setCustomerSearch}
              customerSearchResults={customerSearchResults}
              onRemoveItem={handleRemoveItem}
              onUpdateItemPrice={handleUpdateItemPrice}
              onAddSplit={handleAddSplit}
              onRemoveSplit={handleRemoveSplit}
              onUpdateSplitStaff={handleUpdateSplitStaff}
              onUpdateSplitAmount={handleUpdateSplitAmount}
            />
          </div>

          {/* COLUMN 3: Payment & Summary */}
          <div className="lg:col-span-1">
            <PaymentColumn
              subTotal={subTotal}
              discountAmount={discountAmount}
              setDiscountAmount={setDiscountAmount}
              finalAmount={finalAmount}
              paymentMethod={paymentMethod}
              setPaymentMethod={setPaymentMethod}
              onSubmit={handleSubmit}
              submitting={submitting}
              cartEmpty={cart.length === 0}
            />
          </div>
        </div>
      </div>

      {/* QR Code Modal */}
      {createdInvoice && (
        <InvoiceQRModal 
          invoice={createdInvoice} 
          onClose={() => setCreatedInvoice(null)} 
        />
      )}
    </div>
  );
}

// COLUMN 1: Service Items
function ServiceColumn({ services, search, setSearch, category, setCategory, onAddService }) {
  return (
    <div className="bg-white rounded-2xl shadow-xl p-6 h-[calc(100vh-200px)] flex flex-col">
      <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2" style={{ fontFamily: 'Montserrat, sans-serif' }}>
        <ReceiptIcon size={24} className="text-purple-500" />
        Danh mục Dịch vụ
      </h2>

      {/* Search */}
      <div className="mb-4">
        <div className="relative">
          <MagnifyingGlassIcon size={20} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm dịch vụ..."
            className="w-full pl-10 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-purple-300"
            style={{ fontFamily: 'Montserrat, sans-serif' }}
          />
        </div>
      </div>

      {/* Category Filter */}
      <div className="flex gap-2 mb-4 overflow-x-auto pb-2">
        {CATEGORIES.map(cat => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={`px-4 py-2 rounded-lg whitespace-nowrap transition-colors ${
              category === cat
                ? 'bg-gradient-to-r from-purple-300 to-pink-300 text-gray-800 font-medium'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
            style={{ fontFamily: 'Montserrat, sans-serif' }}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Service List */}
      <div className="flex-1 overflow-y-auto space-y-2">
        {services.length === 0 ? (
          <div className="text-center text-gray-500 py-12" style={{ fontFamily: 'Montserrat, sans-serif' }}>
            Không có dịch vụ nào
          </div>
        ) : (
          services.map(service => (
            <button
              key={service.serviceItemId}
              onClick={() => onAddService(service)}
              className="w-full p-4 bg-gradient-to-r from-purple-50 to-pink-50 hover:from-purple-100 hover:to-pink-100 rounded-xl border-2 border-purple-200 hover:border-purple-400 transition-all text-left"
            >
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-semibold text-gray-800" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                    {service.name}
                  </div>
                  <div className="text-sm text-gray-600" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                    {service.category}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-lg font-bold text-purple-600" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                    {service.basePrice.toLocaleString()}đ
                  </div>
                  <PlusIcon size={20} className="text-purple-500 ml-auto" />
                </div>
              </div>
            </button>
          ))
        )}
      </div>
    </div>
  );
}

// COLUMN 2: Cart & Revenue Splits
function CartColumn({
  cart,
  staff,
  selectedCustomer,
  setSelectedCustomer,
  customerSearch,
  setCustomerSearch,
  customerSearchResults,
  onRemoveItem,
  onUpdateItemPrice,
  onAddSplit,
  onRemoveSplit,
  onUpdateSplitStaff,
  onUpdateSplitAmount,
}) {
  return (
    <div className="bg-white rounded-2xl shadow-xl p-6 h-[calc(100vh-200px)] flex flex-col">
      <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2" style={{ fontFamily: 'Montserrat, sans-serif' }}>
        <UserIcon size={24} className="text-blue-500" />
        Chi tiết Hóa đơn
      </h2>

      {/* Customer Selection */}
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-2" style={{ fontFamily: 'Montserrat, sans-serif' }}>
          Khách hàng
        </label>
        {selectedCustomer ? (
          <div className="flex items-center justify-between p-3 bg-blue-50 rounded-xl border-2 border-blue-200">
            <div>
              <div className="font-medium text-gray-800" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                {selectedCustomer.name}
              </div>
              <div className="text-sm text-gray-600" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                {selectedCustomer.phone}
              </div>
            </div>
            <button
              onClick={() => {
                setSelectedCustomer(null);
                setCustomerSearch('');
              }}
              className="p-1 hover:bg-blue-100 rounded"
            >
              <XCircleIcon size={20} />
            </button>
          </div>
        ) : (
          <div className="relative">
            <input
              type="text"
              value={customerSearch}
              onChange={(e) => setCustomerSearch(e.target.value)}
              placeholder="Tìm theo tên hoặc SĐT (hoặc để trống nếu khách vãng lai)"
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-300"
              style={{ fontFamily: 'Montserrat, sans-serif' }}
            />
            {customerSearchResults.length > 0 && (
              <div className="absolute z-10 w-full mt-1 bg-white border-2 border-gray-200 rounded-xl shadow-lg max-h-48 overflow-y-auto">
                {customerSearchResults.map(customer => (
                  <button
                    key={customer.customerId}
                    onClick={() => {
                      setSelectedCustomer(customer);
                      setCustomerSearch('');
                    }}
                    className="w-full p-3 text-left hover:bg-blue-50 transition-colors"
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
      </div>

      {/* Cart Items */}
      <div className="flex-1 overflow-y-auto space-y-4">
        {cart.length === 0 ? (
          <div className="text-center text-gray-500 py-12" style={{ fontFamily: 'Montserrat, sans-serif' }}>
            Chưa có dịch vụ nào trong giỏ hàng
          </div>
        ) : (
          cart.map(item => (
            <CartItem
              key={item.id}
              item={item}
              staff={staff}
              onRemove={onRemoveItem}
              onUpdatePrice={onUpdateItemPrice}
              onAddSplit={onAddSplit}
              onRemoveSplit={onRemoveSplit}
              onUpdateSplitStaff={onUpdateSplitStaff}
              onUpdateSplitAmount={onUpdateSplitAmount}
            />
          ))
        )}
      </div>
    </div>
  );
}

// Cart Item Component
function CartItem({ item, staff, onRemove, onUpdatePrice, onAddSplit, onRemoveSplit, onUpdateSplitStaff, onUpdateSplitAmount }) {
  const totalSplit = item.revenueSplits.reduce((sum, split) => sum + split.revenueAmount, 0);
  const isValid = item.revenueSplits.length > 0 && Math.abs(totalSplit - item.itemPrice) < 0.01;

  return (
    <div className={`p-4 border-2 rounded-xl ${
      item.errors.splits ? 'border-red-300 bg-red-50' : 'border-gray-200 bg-gray-50'
    }`}>
      {/* Service Info */}
      <div className="flex items-center justify-between mb-3">
        <div className="font-semibold text-gray-800" style={{ fontFamily: 'Montserrat, sans-serif' }}>
          {item.serviceName}
        </div>
        <button
          onClick={() => onRemove(item.id)}
          className="p-1 hover:bg-red-100 rounded text-red-500"
        >
          <TrashIcon size={20} />
        </button>
      </div>

      {/* Item Price */}
      <div className="mb-3">
        <label className="block text-xs font-medium text-gray-600 mb-1" style={{ fontFamily: 'Montserrat, sans-serif' }}>
          Giá dịch vụ
        </label>
        <input
          type="number"
          value={item.itemPrice}
          onChange={(e) => onUpdatePrice(item.id, e.target.value)}
          className="w-full px-3 py-2 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-purple-300"
          style={{ fontFamily: 'Montserrat, sans-serif' }}
        />
      </div>

      {/* Revenue Splits */}
      <div className="mb-3">
        <div className="flex items-center justify-between mb-2">
          <label className="text-xs font-medium text-gray-600" style={{ fontFamily: 'Montserrat, sans-serif' }}>
            Bẻ giá (Người làm)
          </label>
          <button
            onClick={() => onAddSplit(item.id)}
            className="flex items-center gap-1 px-2 py-1 bg-blue-500 text-white text-xs rounded hover:bg-blue-600"
            style={{ fontFamily: 'Montserrat, sans-serif' }}
          >
            <PlusIcon size={14} />
            Thêm
          </button>
        </div>

        {item.revenueSplits.map(split => (
          <div key={split.id} className="flex items-center gap-2 mb-2">
            <select
              value={split.staffId || ''}
              onChange={(e) => onUpdateSplitStaff(item.id, split.id, e.target.value)}
              className="flex-1 px-2 py-2 border border-gray-300 rounded text-sm"
              style={{ fontFamily: 'Montserrat, sans-serif' }}
            >
              {staff.map(s => (
                <option key={s.staffId} value={s.staffId}>
                  {s.name}
                </option>
              ))}
            </select>
            <input
              type="number"
              value={split.revenueAmount}
              onChange={(e) => onUpdateSplitAmount(item.id, split.id, e.target.value)}
              placeholder="Số tiền"
              className="w-28 px-2 py-2 border border-gray-300 rounded text-sm"
              style={{ fontFamily: 'Montserrat, sans-serif' }}
            />
            <button
              onClick={() => onRemoveSplit(item.id, split.id)}
              className="p-1 hover:bg-red-100 rounded text-red-500"
            >
              <MinusIcon size={16} />
            </button>
          </div>
        ))}
      </div>

      {/* Validation Summary */}
      <div className={`text-xs p-2 rounded ${
        isValid ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
      }`} style={{ fontFamily: 'Montserrat, sans-serif' }}>
        Tổng bẻ: <strong>{totalSplit.toLocaleString()}đ</strong> / Giá DV: <strong>{item.itemPrice.toLocaleString()}đ</strong>
        {!isValid && ' ⚠️ Chưa khớp!'}
      </div>

      {/* Error Message */}
      {item.errors.splits && (
        <div className="text-xs text-red-600 mt-2" style={{ fontFamily: 'Montserrat, sans-serif' }}>
          ❌ {item.errors.splits}
        </div>
      )}
    </div>
  );
}

// COLUMN 3: Payment & Summary
function PaymentColumn({ subTotal, discountAmount, setDiscountAmount, finalAmount, paymentMethod, setPaymentMethod, onSubmit, submitting, cartEmpty }) {
  return (
    <div className="bg-white rounded-2xl shadow-xl p-6 h-[calc(100vh-200px)] flex flex-col">
      <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2" style={{ fontFamily: 'Montserrat, sans-serif' }}>
        <CurrencyDollarIcon size={24} className="text-green-500" />
        Thanh toán
      </h2>

      <div className="flex-1 space-y-6">
        {/* Subtotal */}
        <div>
          <div className="text-sm text-gray-600 mb-1" style={{ fontFamily: 'Montserrat, sans-serif' }}>
            Tổng tiền dịch vụ
          </div>
          <div className="text-2xl font-bold text-gray-800" style={{ fontFamily: 'Montserrat, sans-serif' }}>
            {subTotal.toLocaleString()}đ
          </div>
        </div>

        {/* Discount */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2" style={{ fontFamily: 'Montserrat, sans-serif' }}>
            Giảm giá
          </label>
          <input
            type="number"
            value={discountAmount}
            onChange={(e) => setDiscountAmount(parseFloat(e.target.value) || 0)}
            className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-green-300 text-lg"
            style={{ fontFamily: 'Montserrat, sans-serif' }}
            placeholder="0"
          />
        </div>

        {/* Final Amount */}
        <div className="p-4 bg-gradient-to-r from-green-50 to-blue-50 rounded-xl border-2 border-green-300">
          <div className="text-sm text-gray-600 mb-1" style={{ fontFamily: 'Montserrat, sans-serif' }}>
            Tổng cộng
          </div>
          <div className="text-3xl font-bold text-green-600" style={{ fontFamily: 'Montserrat, sans-serif' }}>
            {finalAmount.toLocaleString()}đ
          </div>
        </div>

        {/* Payment Method */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2" style={{ fontFamily: 'Montserrat, sans-serif' }}>
            Hình thức thanh toán
          </label>
          <div className="grid grid-cols-3 gap-2">
            {PAYMENT_METHODS.map(method => (
              <button
                key={method}
                onClick={() => setPaymentMethod(method)}
                className={`px-4 py-3 rounded-xl border-2 transition-all ${
                  paymentMethod === method
                    ? 'bg-gradient-to-r from-emerald-300 to-teal-300 text-gray-800 font-medium border-emerald-400'
                    : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100'
                }`}
                style={{ fontFamily: 'Montserrat, sans-serif' }}
              >
                {method}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Submit Button */}
      <button
        onClick={onSubmit}
        disabled={cartEmpty || submitting}
        className={`w-full py-4 rounded-xl text-lg font-bold transition-all ${
          cartEmpty || submitting
            ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
            : 'bg-gradient-to-r from-emerald-300 to-teal-300 text-gray-800 hover:from-emerald-400 hover:to-teal-400 shadow-md hover:shadow-lg'
        }`}
        style={{ fontFamily: 'Montserrat, sans-serif' }}
      >
        {submitting ? (
          <span className="flex items-center justify-center gap-2">
            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            Đang xử lý...
          </span>
        ) : (
          <>
            <CheckCircleIcon size={24} className="inline mr-2" />
            THANH TOÁN
          </>
        )}
      </button>
    </div>
  );
}

import { useRef, useCallback } from 'react';

/**
 * Custom hook để sử dụng Toast notifications
 * 
 * Usage:
 * const toast = useToast();
 * toast.success('Thành công!', 'Dữ liệu đã được lưu');
 * toast.error('Lỗi!', 'Không thể kết nối đến server');
 */
export function useToast() {
  const toasterRef = useRef(null);

  const show = useCallback((options) => {
    toasterRef.current?.show(options);
  }, []);

  const success = useCallback((title, message, options = {}) => {
    show({
      title,
      message,
      variant: 'success',
      duration: 3000,
      ...options,
    });
  }, [show]);

  const error = useCallback((title, message, options = {}) => {
    show({
      title,
      message,
      variant: 'error',
      duration: 4000,
      ...options,
    });
  }, [show]);

  const warning = useCallback((title, message, options = {}) => {
    show({
      title,
      message,
      variant: 'warning',
      duration: 3500,
      ...options,
    });
  }, [show]);

  const info = useCallback((title, message, options = {}) => {
    show({
      title,
      message,
      variant: 'default',
      duration: 3000,
      ...options,
    });
  }, [show]);

  return {
    toasterRef,
    show,
    success,
    error,
    warning,
    info,
  };
}

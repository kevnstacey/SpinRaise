
import React, { createContext, useContext, useState, useCallback, useRef, useEffect } from 'react';
import { X, CheckCircle, AlertCircle, Info, AlertTriangle } from 'lucide-react';

export type ToastType = 'success' | 'error' | 'info' | 'warning';

interface Toast {
  id: string;
  message: string;
  type: ToastType;
}

interface ToastContextType {
  addToast: (message: string, type?: ToastType, duration?: number) => void;
  removeToast: (id: string) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
};

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  const addToast = useCallback((message: string, type: ToastType = 'info', duration = 3000) => {
    const id = Math.random().toString(36).substr(2, 9);
    setToasts((prev) => [...prev, { id, message, type }]);

    if (duration > 0) {
      setTimeout(() => {
        removeToast(id);
      }, duration);
    }
  }, [removeToast]);

  return (
    <ToastContext.Provider value={{ addToast, removeToast }}>
      {children}
      <div className="fixed bottom-6 right-6 z-[100] flex flex-col gap-3 pointer-events-none">
        {toasts.map((toast) => (
          <ToastItem key={toast.id} toast={toast} onDismiss={removeToast} />
        ))}
      </div>
    </ToastContext.Provider>
  );
};

const ToastItem: React.FC<{ toast: Toast; onDismiss: (id: string) => void }> = ({ toast, onDismiss }) => {
  // Mount animation state
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    requestAnimationFrame(() => setIsVisible(true));
  }, []);

  const handleDismiss = () => {
      setIsVisible(false);
      setTimeout(() => onDismiss(toast.id), 300); // Wait for exit animation
  };

  const icons = {
    success: <CheckCircle size={20} className="text-green-500" />,
    error: <AlertCircle size={20} className="text-red-500" />,
    warning: <AlertTriangle size={20} className="text-orange-500" />,
    info: <Info size={20} className="text-blue-500" />,
  };

  const bgColors = {
    success: 'bg-white border-green-100',
    error: 'bg-white border-red-100',
    warning: 'bg-white border-orange-100',
    info: 'bg-white border-blue-100',
  };

  return (
    <div 
        className={`
            pointer-events-auto flex items-center gap-3 p-4 rounded-xl shadow-lg border border-l-4 min-w-[300px] max-w-md transition-all duration-300 ease-out transform
            ${bgColors[toast.type]}
            ${toast.type === 'success' ? 'border-l-green-500' : ''}
            ${toast.type === 'error' ? 'border-l-red-500' : ''}
            ${toast.type === 'warning' ? 'border-l-orange-500' : ''}
            ${toast.type === 'info' ? 'border-l-blue-500' : ''}
            ${isVisible ? 'translate-x-0 opacity-100' : 'translate-x-12 opacity-0'}
        `}
    >
      <div className="shrink-0">{icons[toast.type]}</div>
      <p className="text-slate-700 text-sm font-medium flex-1">{toast.message}</p>
      <button 
        onClick={handleDismiss} 
        className="text-slate-400 hover:text-slate-600 transition-colors shrink-0"
      >
        <X size={16} />
      </button>
    </div>
  );
};

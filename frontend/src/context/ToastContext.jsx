import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Snackbar } from '@mui/material';

const ToastContext = createContext(null);

const DEFAULT_AUTO_HIDE_MS = 3500;

export const ToastProvider = ({ children }) => {
  const [currentToast, setCurrentToast] = useState(null);
  const queueRef = useRef([]);

  const showNext = useCallback(() => {
    const next = queueRef.current.shift();
    setCurrentToast(next || null);
  }, []);

  const enqueueToast = useCallback(
    ({ message, severity = 'info', autoHideMs = DEFAULT_AUTO_HIDE_MS }) => {
      const toast = {
        id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
        message,
        severity,
        autoHideMs,
      };

      if (!currentToast) {
        setCurrentToast(toast);
      } else {
        queueRef.current.push(toast);
      }
    },
    [currentToast],
  );

  const value = useMemo(() => ({ enqueueToast }), [enqueueToast]);

  useEffect(() => {
    const handler = (event) => {
      const detail = event?.detail;
      if (!detail?.message) return;
      enqueueToast(detail);
    };
    window.addEventListener('toast', handler);
    return () => window.removeEventListener('toast', handler);
  }, [enqueueToast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <Snackbar
        open={!!currentToast}
        autoHideDuration={currentToast?.autoHideMs ?? DEFAULT_AUTO_HIDE_MS}
        onClose={() => setCurrentToast(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        TransitionProps={{
          onExited: showNext,
        }}
      >
        <Alert
          severity={currentToast?.severity ?? 'info'}
          variant="filled"
          sx={{ width: '100%' }}
          onClose={() => setCurrentToast(null)}
        >
          {currentToast?.message ?? ''}
        </Alert>
      </Snackbar>
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return ctx;
};


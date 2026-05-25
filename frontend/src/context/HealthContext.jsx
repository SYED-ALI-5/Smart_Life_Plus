import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';

import { useAuth } from './AuthContext';
import { healthService, predictionService } from '../services/api';

const HealthContext = createContext(null);

export const HealthProvider = ({ children }) => {
  const { user, isAuthenticated } = useAuth();
  const userId = user?.id;

  const [dashboardData, setDashboardData] = useState({ health: [], predictions: [] });
  const [historyRecords, setHistoryRecords] = useState([]);

  const [dashboardLoading, setDashboardLoading] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [dashboardError, setDashboardError] = useState('');
  const [historyError, setHistoryError] = useState('');

  const cacheRef = useRef({
    dashboardFetchedAt: 0,
    historyFetchedAt: 0,
    dashboardInFlight: null,
    historyInFlight: null,
    userId: null,
  });

  const resetCacheForUser = useCallback(() => {
    cacheRef.current = {
      dashboardFetchedAt: 0,
      historyFetchedAt: 0,
      dashboardInFlight: null,
      historyInFlight: null,
      userId,
    };
    setDashboardData({ health: [], predictions: [] });
    setHistoryRecords([]);
    setDashboardError('');
    setHistoryError('');
  }, [userId]);

  useEffect(() => {
    if (!isAuthenticated) {
      resetCacheForUser();
      return;
    }
    if (cacheRef.current.userId !== userId) {
      resetCacheForUser();
    }
  }, [isAuthenticated, userId, resetCacheForUser]);

  const ensureDashboardData = useCallback(
    async ({ force = false, maxAgeMs = 60_000 } = {}) => {
      if (!userId) return null;

      const now = Date.now();
      const isFresh = now - cacheRef.current.dashboardFetchedAt < maxAgeMs;
      if (!force && isFresh && dashboardData.health.length) {
        return dashboardData;
      }

      if (cacheRef.current.dashboardInFlight) {
        return cacheRef.current.dashboardInFlight;
      }

      setDashboardLoading(true);
      setDashboardError('');

      const requestPromise = healthService
        .getDashboardData(userId)
        .then((payload) => {
          setDashboardData(payload);
          cacheRef.current.dashboardFetchedAt = Date.now();
          return payload;
        })
        .catch((error) => {
          setDashboardError(error?.message || 'Failed to fetch dashboard data.');
          throw error;
        })
        .finally(() => {
          cacheRef.current.dashboardInFlight = null;
          setDashboardLoading(false);
        });

      cacheRef.current.dashboardInFlight = requestPromise;
      return requestPromise;
    },
    [dashboardData, userId],
  );

  const ensureHistoryRecords = useCallback(
    async ({ force = false, maxAgeMs = 120_000 } = {}) => {
      if (!userId) return null;

      const now = Date.now();
      const isFresh = now - cacheRef.current.historyFetchedAt < maxAgeMs;
      if (!force && isFresh && historyRecords.length) {
        return historyRecords;
      }

      if (cacheRef.current.historyInFlight) {
        return cacheRef.current.historyInFlight;
      }

      setHistoryLoading(true);
      setHistoryError('');

      const requestPromise = healthService
        .getHealthHistory(userId)
        .then((rows) => {
          setHistoryRecords(rows);
          cacheRef.current.historyFetchedAt = Date.now();
          return rows;
        })
        .catch((error) => {
          setHistoryError(error?.message || 'Failed to fetch health history.');
          throw error;
        })
        .finally(() => {
          cacheRef.current.historyInFlight = null;
          setHistoryLoading(false);
        });

      cacheRef.current.historyInFlight = requestPromise;
      return requestPromise;
    },
    [historyRecords.length, userId],
  );

  const generatePrediction = useCallback(
    async ({ metricType = 'steps', clearOldPredictions = true } = {}) => {
      if (!userId) {
        throw new Error('User ID missing. Please login again.');
      }

      const result = await predictionService.generatePrediction({
        userId,
        metricType,
        clearOldPredictions,
      });

      // Predictions change dashboard view; force refresh.
      await ensureDashboardData({ force: true });
      return result;
    },
    [ensureDashboardData, userId],
  );

  const markStale = useCallback(() => {
    cacheRef.current.dashboardFetchedAt = 0;
    cacheRef.current.historyFetchedAt = 0;
  }, []);

  const latestHealth = useMemo(() => {
    return dashboardData.health[dashboardData.health.length - 1] || null;
  }, [dashboardData.health]);

  return (
    <HealthContext.Provider
      value={{
        // data
        dashboardData,
        historyRecords,
        latestHealth,

        // loading + errors
        dashboardLoading,
        historyLoading,
        dashboardError,
        historyError,

        // actions (cached)
        ensureDashboardData,
        ensureHistoryRecords,
        generatePrediction,
        markStale,
      }}
    >
      {children}
    </HealthContext.Provider>
  );
};

export const useHealth = () => {
  const context = useContext(HealthContext);
  if (!context) {
    throw new Error('useHealth must be used within a HealthProvider');
  }
  return context;
};

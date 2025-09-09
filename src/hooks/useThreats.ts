import { useState, useEffect, useCallback } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ThreatEvent } from '@/data/mockThreats';
import { threatService, ThreatFilters, ThreatStats } from '@/services/threatService';

const THREAT_QUERY_KEY = 'threats';
const STATS_QUERY_KEY = 'threat-stats';
const HEALTH_QUERY_KEY = 'health';

export const useThreats = (filters: ThreatFilters = {}) => {
  const queryClient = useQueryClient();
  
  const {
    data: threats = [],
    isLoading,
    error,
    refetch
  } = useQuery({
    queryKey: [THREAT_QUERY_KEY, filters],
    queryFn: () => threatService.getThreats(filters),
    refetchInterval: 60000, // Refetch every minute
    staleTime: 30000, // Consider data stale after 30 seconds
    retry: 3,
    retryDelay: 1000,
  });

  const refreshThreats = useCallback(async () => {
    try {
      const success = await threatService.refreshThreats();
      if (success) {
        // Invalidate and refetch all threat-related queries
        queryClient.invalidateQueries({ queryKey: [THREAT_QUERY_KEY] });
        queryClient.invalidateQueries({ queryKey: [STATS_QUERY_KEY] });
      }
      return success;
    } catch (error) {
      console.error('Error refreshing threats:', error);
      return false;
    }
  }, [queryClient]);

  return {
    threats,
    isLoading,
    error,
    refetch,
    refreshThreats
  };
};

export const useThreatStats = () => {
  const {
    data: stats,
    isLoading,
    error
  } = useQuery({
    queryKey: [STATS_QUERY_KEY],
    queryFn: () => threatService.getThreatStats(),
    refetchInterval: 120000, // Refetch every 2 minutes
    staleTime: 60000, // Consider data stale after 1 minute
    retry: 2,
  });

  return {
    stats,
    isLoading,
    error
  };
};

export const useHealthStatus = () => {
  const {
    data: health,
    isLoading,
    error
  } = useQuery({
    queryKey: [HEALTH_QUERY_KEY],
    queryFn: () => threatService.getHealthStatus(),
    refetchInterval: 30000, // Refetch every 30 seconds
    staleTime: 15000, // Consider data stale after 15 seconds
    retry: 1,
  });

  return {
    health,
    isLoading,
    error
  };
};

export const useThreatById = (id: string | null) => {
  const {
    data: threat,
    isLoading,
    error
  } = useQuery({
    queryKey: ['threat', id],
    queryFn: () => threatService.getThreatById(id!),
    enabled: !!id,
    retry: 2,
  });

  return {
    threat,
    isLoading,
    error
  };
};
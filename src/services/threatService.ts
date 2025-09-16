import { ThreatEvent } from '@/data/mockThreats';

// Use relative path so Vite dev proxy can forward requests to backend during development.
// In production, set an explicit base via VITE_API_BASE if needed.
const API_BASE_URL = (import.meta.env.VITE_API_BASE as string) || `${window.location.protocol}//${window.location.host}/api`;

export interface ThreatStats {
  total_events: number;
  by_type: Record<string, number>;
  by_severity: Record<string, number>;
  breaking_news: number;
  avg_score: number;
  last_update: string | null;
}

export interface ThreatFilters {
  limit?: number;
  type?: string;
  min_score?: number;
}

class ThreatService {
  private async fetchFromAPI<T>(endpoint: string): Promise<T> {
    try {
      const response = await fetch(`${API_BASE_URL}${endpoint}`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('API fetch error:', error);
      throw error;
    }
  }

  async getThreats(filters: ThreatFilters = {}): Promise<ThreatEvent[]> {
    try {
      const params = new URLSearchParams();
      
      if (filters.limit) params.append('limit', filters.limit.toString());
      if (filters.type) params.append('type', filters.type);
      if (filters.min_score) params.append('min_score', filters.min_score.toString());
      
      const queryString = params.toString();
      const endpoint = queryString ? `/threats?${queryString}` : '/threats';
      
      const data = await this.fetchFromAPI<{ events: ThreatEvent[] }>(endpoint);
      return data.events || [];
    } catch (error) {
      console.error('Error fetching threats:', error);
      // Return empty array on error to prevent app crash
      return [];
    }
  }

  async getThreatById(id: string): Promise<ThreatEvent | null> {
    try {
      const data = await this.fetchFromAPI<ThreatEvent>(`/threats/${id}`);
      return data;
    } catch (error) {
      console.error('Error fetching threat by ID:', error);
      return null;
    }
  }

  async getThreatStats(): Promise<ThreatStats | null> {
    try {
      const data = await this.fetchFromAPI<ThreatStats>('/threats/stats');
      return data;
    } catch (error) {
      console.error('Error fetching threat stats:', error);
      return null;
    }
  }

  async refreshThreats(): Promise<boolean> {
    try {
      const response = await fetch(`${API_BASE_URL}/threats/refresh`, {
        method: 'POST',
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return true;
    } catch (error) {
      console.error('Error refreshing threats:', error);
      return false;
    }
  }

  async getHealthStatus(): Promise<{ status: string; events_count: number; last_update: string | null } | null> {
    try {
      const data = await this.fetchFromAPI<{ status: string; events_count: number; last_update: string | null }>('/health');
      return data;
    } catch (error) {
      console.error('Error fetching health status:', error);
      return null;
    }
  }
}

export const threatService = new ThreatService();
import { useState, useEffect, useCallback } from 'react';
import { ThreatEvent } from '@/data/mockThreats';
import { ThreatNotification } from '@/services/notificationService';

interface ThreatHierarchyState {
  threats: ThreatEvent[];
  maxThreats: number;
  lastUpdate: string | null;
}

export const useThreatHierarchy = (initialThreats: ThreatEvent[] = [], maxThreats: number = 10) => {
  const [hierarchyState, setHierarchyState] = useState<ThreatHierarchyState>({
    threats: initialThreats,
    maxThreats,
    lastUpdate: null
  });

  // Sort threats by score (highest first), then by timestamp (newest first)
  const sortThreats = useCallback((threats: ThreatEvent[]): ThreatEvent[] => {
    return [...threats].sort((a, b) => {
      // First sort by score (descending)
      if (b.score !== a.score) {
        return b.score - a.score;
      }
      // Then by timestamp (newest first)
      return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime();
    });
  }, []);

  // Add new threats and maintain hierarchy
  const addThreats = useCallback((newThreats: ThreatEvent[]) => {
    setHierarchyState(prevState => {
      // Combine existing and new threats
      const allThreats = [...prevState.threats, ...newThreats];
      
      // Remove duplicates based on ID
      const uniqueThreats = allThreats.filter((threat, index, self) => 
        index === self.findIndex(t => t.id === threat.id)
      );
      
      // Sort threats
      const sortedThreats = sortThreats(uniqueThreats);
      
      // Keep only the top threats (highest scores)
      const topThreats = sortedThreats.slice(0, prevState.maxThreats);
      
      return {
        ...prevState,
        threats: topThreats,
        lastUpdate: new Date().toISOString()
      };
    });
  }, [sortThreats]);

  // Replace lowest threat with new high-threat event
  const replaceLowestThreat = useCallback((newThreat: ThreatEvent) => {
    setHierarchyState(prevState => {
      if (prevState.threats.length < prevState.maxThreats) {
        // If we haven't reached max capacity, just add the new threat
        return addThreats([newThreat]);
      }
      
      // Find the lowest scoring threat
      const sortedThreats = sortThreats(prevState.threats);
      const lowestThreat = sortedThreats[sortedThreats.length - 1];
      
      // Only replace if the new threat has a higher score
      if (newThreat.score > lowestThreat.score) {
        // Remove the lowest threat and add the new one
        const filteredThreats = prevState.threats.filter(t => t.id !== lowestThreat.id);
        const updatedThreats = [...filteredThreats, newThreat];
        const sortedUpdatedThreats = sortThreats(updatedThreats);
        
        return {
          ...prevState,
          threats: sortedUpdatedThreats,
          lastUpdate: new Date().toISOString()
        };
      }
      
      return prevState;
    });
  }, [addThreats, sortThreats]);

  // Handle high-threat notifications
  const handleHighThreatNotification = useCallback((notification: ThreatNotification) => {
    const { threats } = notification;
    
    // For each high-threat event, try to replace the lowest threat
    threats.forEach(threat => {
      replaceLowestThreat(threat);
    });
  }, [replaceLowestThreat]);

  // Update threats from external source
  const updateThreats = useCallback((newThreats: ThreatEvent[]) => {
    setHierarchyState(prevState => ({
      ...prevState,
      threats: sortThreats(newThreats).slice(0, prevState.maxThreats),
      lastUpdate: new Date().toISOString()
    }));
  }, [sortThreats]);

  // Get current hierarchy statistics
  const getHierarchyStats = useCallback(() => {
    const { threats } = hierarchyState;
    if (threats.length === 0) {
      return {
        totalThreats: 0,
        highestScore: 0,
        lowestScore: 0,
        averageScore: 0,
        highThreatCount: 0
      };
    }

    const scores = threats.map(t => t.score);
    const highThreatCount = threats.filter(t => t.score >= 7.0).length;

    return {
      totalThreats: threats.length,
      highestScore: Math.max(...scores),
      lowestScore: Math.min(...scores),
      averageScore: scores.reduce((sum, score) => sum + score, 0) / scores.length,
      highThreatCount
    };
  }, [hierarchyState.threats]);

  // Initialize with provided threats
  useEffect(() => {
    if (initialThreats.length > 0) {
      updateThreats(initialThreats);
    }
  }, [initialThreats, updateThreats]);

  return {
    threats: hierarchyState.threats,
    lastUpdate: hierarchyState.lastUpdate,
    addThreats,
    replaceLowestThreat,
    handleHighThreatNotification,
    updateThreats,
    getHierarchyStats,
    isAtCapacity: hierarchyState.threats.length >= hierarchyState.maxThreats
  };
};
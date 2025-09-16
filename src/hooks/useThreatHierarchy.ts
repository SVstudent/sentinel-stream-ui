import { useState, useEffect, useCallback } from 'react';
import { ThreatEvent } from '@/data/mockThreats';
import { ThreatNotification } from '@/services/notificationService';

interface ThreatHierarchyState {
  threats: ThreatEvent[];
  maxThreats: number;
  lastUpdate: string | null;
}

export const useThreatHierarchy = (
  initialThreats: ThreatEvent[] = [],
  maxThreats: number = 10
) => {
  const [hierarchyState, setHierarchyState] = useState<ThreatHierarchyState>({
    threats: initialThreats,
    maxThreats,
    lastUpdate: null
  });

  // Sort threats by score (highest first), then by timestamp (newest first)
  const sortThreats = useCallback((threats: ThreatEvent[]): ThreatEvent[] => {
    return [...threats].sort((a, b) => {
      if (b.score !== a.score) {
        return b.score - a.score; // higher score first
      }
      return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(); // newer first
    });
  }, []);

  // Utility function: merge + sort + trim threats
  const mergeThreats = useCallback(
    (prevState: ThreatHierarchyState, newThreats: ThreatEvent[]): ThreatHierarchyState => {
      const allThreats = [...prevState.threats, ...newThreats];

      // Remove duplicates by ID
      const uniqueThreats = allThreats.filter(
        (threat, index, self) => index === self.findIndex(t => t.id === threat.id)
      );

      // Sort and keep only top N
      const sortedThreats = sortThreats(uniqueThreats).slice(0, prevState.maxThreats);

      return {
        ...prevState,
        threats: sortedThreats,
        lastUpdate: new Date().toISOString()
      };
    },
    [sortThreats]
  );

  // Add new threats and maintain hierarchy
  const addThreats = useCallback(
    (newThreats: ThreatEvent[]) => {
      setHierarchyState(prevState => mergeThreats(prevState, newThreats));
    },
    [mergeThreats]
  );

  // Replace lowest threat with new high-threat event
  const replaceLowestThreat = useCallback(
    (newThreat: ThreatEvent) => {
      setHierarchyState(prevState => {
        if (prevState.threats.length < prevState.maxThreats) {
          // Not at capacity yet → just merge
          return mergeThreats(prevState, [newThreat]);
        }

        // At capacity → check lowest threat
        const sortedThreats = sortThreats(prevState.threats);
        const lowestThreat = sortedThreats[sortedThreats.length - 1];

        if (newThreat.score > lowestThreat.score) {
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
    },
    [mergeThreats, sortThreats]
  );

  // Handle high-threat notifications
  const handleHighThreatNotification = useCallback(
    (notification: ThreatNotification) => {
      const { threats } = notification;
      threats.forEach(threat => {
        replaceLowestThreat(threat);
      });
    },
    [replaceLowestThreat]
  );

  // Update threats from external source
  const updateThreats = useCallback(
    (newThreats: ThreatEvent[]) => {
      setHierarchyState(prevState => ({
        ...prevState,
        threats: sortThreats(newThreats).slice(0, prevState.maxThreats),
        lastUpdate: new Date().toISOString()
      }));
    },
    [sortThreats]
  );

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

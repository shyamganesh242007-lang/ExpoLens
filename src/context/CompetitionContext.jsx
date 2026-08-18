import React, { createContext, useContext, useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { getCompetitionBySlug } from '../services/competitionService';

const CompetitionContext = createContext(null);

export const CompetitionProvider = ({ children }) => {
  const { slug } = useParams();
  const [competition, setCompetition] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;
    const loadCompetition = async () => {
      if (!slug) {
        setLoading(false);
        return;
      }
      try {
        setLoading(true);
        setError(null);
        const comp = await getCompetitionBySlug(slug);
        if (isMounted) {
          if (comp) {
            setCompetition(comp);
          } else {
            setError('Competition not found');
            setCompetition(null);
          }
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || 'Failed to load competition details');
          setCompetition(null);
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadCompetition();

    return () => {
      isMounted = false;
    };
  }, [slug]);

  return (
    <CompetitionContext.Provider
      value={{
        slug,
        competition,
        loading,
        error
      }}
    >
      {children}
    </CompetitionContext.Provider>
  );
};

export const useCompetition = () => {
  const context = useContext(CompetitionContext);
  if (!context) {
    throw new Error('useCompetition must be used within a CompetitionProvider');
  }
  return context;
};

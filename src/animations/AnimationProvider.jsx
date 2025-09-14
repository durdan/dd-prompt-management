import { createContext, useContext, useState } from 'react';
import { useReducedMotion } from 'framer-motion';

const AnimationContext = createContext();

export const useAnimationSettings = () => {
  const context = useContext(AnimationContext);
  if (!context) {
    throw new Error('useAnimationSettings must be used within AnimationProvider');
  }
  return context;
};

export const AnimationProvider = ({ children }) => {
  const shouldReduceMotion = useReducedMotion();
  const [performanceMode, setPerformanceMode] = useState(false);
  
  const settings = {
    reduceMotion: shouldReduceMotion,
    performanceMode,
    setPerformanceMode,
    // Global animation settings
    defaultTransition: {
      type: "spring",
      stiffness: 300,
      damping: 20
    },
    // Optimized settings for performance mode
    optimizedTransition: {
      duration: 0.2,
      ease: "easeOut"
    }
  };
  
  return (
    <AnimationContext.Provider value={settings}>
      {children}
    </AnimationContext.Provider>
  );
};
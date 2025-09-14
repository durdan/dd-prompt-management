import { motion, useReducedMotion } from 'framer-motion';
import { lazy, Suspense } from 'react';

// Lazy load heavy animation components
const HeavyAnimation = lazy(() => import('./HeavyAnimation'));

// Hook to respect user's motion preferences
export const useOptimizedAnimation = (animation) => {
  const shouldReduceMotion = useReducedMotion();
  
  if (shouldReduceMotion) {
    return {
      ...animation,
      transition: { duration: 0.01 } // Nearly instant for reduced motion
    };
  }
  
  return animation;
};

// Optimized motion component that respects performance settings
export const OptimizedMotion = ({ children, ...motionProps }) => {
  const shouldReduceMotion = useReducedMotion();
  const optimizedProps = useOptimizedAnimation(motionProps);
  
  // Skip complex animations if user prefers reduced motion
  if (shouldReduceMotion && motionProps.complex) {
    return <div>{children}</div>;
  }
  
  return (
    <motion.div {...optimizedProps}>
      {children}
    </motion.div>
  );
};

// Performance-aware animation wrapper
export const PerformanceWrapper = ({ children, fallback = null }) => {
  return (
    <Suspense fallback={fallback}>
      {children}
    </Suspense>
  );
};

// Viewport-based animation trigger for performance
export const ViewportAnimation = ({ children, ...motionProps }) => {
  return (
    <motion.div
      {...motionProps}
      viewport={{ once: true, margin: "-100px" }} // Trigger before entering viewport
      whileInView="animate"
      initial="initial"
    >
      {children}
    </motion.div>
  );
};
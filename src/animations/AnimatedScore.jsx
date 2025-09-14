import { motion, useSpring, useTransform } from 'framer-motion';
import { useEffect } from 'react';

const AnimatedScore = ({ value, duration = 1000, className = '' }) => {
  const spring = useSpring(0, { duration });
  const display = useTransform(spring, (current) => Math.round(current));

  useEffect(() => {
    spring.set(value);
  }, [spring, value]);

  return (
    <motion.div
      className={`animated-score ${className}`}
      initial={{ scale: 1 }}
      animate={{ scale: [1, 1.2, 1] }}
      transition={{ duration: 0.3 }}
      key={value} // Re-trigger animation on value change
    >
      <motion.span>{display}</motion.span>
      <motion.div
        className="score-pulse"
        initial={{ scale: 1, opacity: 0.5 }}
        animate={{ scale: 2, opacity: 0 }}
        transition={{ duration: 0.6 }}
        key={`pulse-${value}`}
      />
    </motion.div>
  );
};

export default AnimatedScore;
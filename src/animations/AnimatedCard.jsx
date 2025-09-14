import { motion } from 'framer-motion';
import { cardHover } from './variants';

const AnimatedCard = ({ 
  children, 
  onClick, 
  isSelected = false, 
  className = '',
  disabled = false 
}) => {
  return (
    <motion.div
      className={`animated-card ${className} ${isSelected ? 'selected' : ''}`}
      variants={cardHover}
      initial="rest"
      whileHover={!disabled ? "hover" : "rest"}
      whileTap={!disabled ? "tap" : "rest"}
      animate={isSelected ? { 
        scale: 1.02, 
        boxShadow: "0 8px 25px rgba(0,0,0,0.15)" 
      } : "rest"}
      onClick={disabled ? undefined : onClick}
      transition={{ 
        type: "spring", 
        stiffness: 300, 
        damping: 20 
      }}
      layout // Smooth layout changes
    >
      {children}
      {isSelected && (
        <motion.div
          className="selection-indicator"
          layoutId="selection"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        />
      )}
    </motion.div>
  );
};

export default AnimatedCard;
import { motion } from 'framer-motion';
import { buttonPress } from './variants';

// Animated button with micro-interactions
export const AnimatedButton = ({ 
  children, 
  onClick, 
  variant = 'primary', 
  disabled = false,
  className = '' 
}) => {
  return (
    <motion.button
      className={`animated-button ${variant} ${className}`}
      variants={buttonPress}
      initial="rest"
      whileHover={!disabled ? "hover" : "rest"}
      whileTap={!disabled ? "tap" : "rest"}
      onClick={disabled ? undefined : onClick}
      disabled={disabled}
      transition={{ type: "spring", stiffness: 400, damping: 17 }}
    >
      <motion.span
        animate={disabled ? { opacity: 0.6 } : { opacity: 1 }}
      >
        {children}
      </motion.span>
    </motion.button>
  );
};

// Animated input with focus states
export const AnimatedInput = ({ 
  label, 
  error, 
  className = '', 
  ...inputProps 
}) => {
  return (
    <motion.div className={`animated-input-container ${className}`}>
      <motion.label
        className="input-label"
        animate={{ y: inputProps.value ? -20 : 0 }}
        transition={{ type: "spring", stiffness: 300, damping: 20 }}
      >
        {label}
      </motion.label>
      <motion.input
        className="animated-input"
        whileFocus={{ 
          scale: 1.02,
          boxShadow: "0 0 0 2px rgba(59, 130, 246, 0.5)"
        }}
        transition={{ type: "spring", stiffness: 300, damping: 20 }}
        {...inputProps}
      />
      <AnimatePresence>
        {error && (
          <motion.div
            className="input-error"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {error}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

// Success/Error feedback animation
export const FeedbackAnimation = ({ type, message, onComplete }) => {
  const variants = {
    success: { 
      scale: [0, 1.2, 1], 
      backgroundColor: ["#10B981", "#10B981", "#10B981"] 
    },
    error: { 
      scale: [0, 1.2, 1], 
      backgroundColor: ["#EF4444", "#EF4444", "#EF4444"] 
    }
  };

  return (
    <motion.div
      className={`feedback-animation ${type}`}
      initial={{ scale: 0, opacity: 0 }}
      animate={{ 
        scale: 1, 
        opacity: 1,
        ...variants[type]
      }}
      exit={{ scale: 0, opacity: 0 }}
      transition={{ duration: 0.5 }}
      onAnimationComplete={onComplete}
    >
      {message}
    </motion.div>
  );
};
import { motion, AnimatePresence } from 'framer-motion';
import { fadeInUp } from './variants';

const PageTransition = ({ children, pageKey, className = '' }) => {
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={pageKey}
        className={`page-transition ${className}`}
        variants={fadeInUp}
        initial="initial"
        animate="animate"
        exit="exit"
        transition={{ 
          duration: 0.3, 
          ease: "easeInOut" 
        }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
};

export default PageTransition;
import { motion } from 'framer-motion';

// Skeleton loader component
export const SkeletonLoader = ({ width = '100%', height = '20px', className = '' }) => {
  return (
    <motion.div
      className={`skeleton-loader ${className}`}
      style={{ width, height }}
      animate={{
        opacity: [0.5, 1, 0.5]
      }}
      transition={{
        duration: 1.5,
        repeat: Infinity,
        ease: "easeInOut"
      }}
    />
  );
};

// Spinning loader
export const SpinLoader = ({ size = 40, className = '' }) => {
  return (
    <motion.div
      className={`spin-loader ${className}`}
      style={{ width: size, height: size }}
      animate={{ rotate: 360 }}
      transition={{
        duration: 1,
        repeat: Infinity,
        ease: "linear"
      }}
    />
  );
};

// Pulse loader
export const PulseLoader = ({ className = '' }) => {
  return (
    <motion.div
      className={`pulse-loader ${className}`}
      animate={{
        scale: [1, 1.2, 1],
        opacity: [0.5, 1, 0.5]
      }}
      transition={{
        duration: 1.5,
        repeat: Infinity,
        ease: "easeInOut"
      }}
    />
  );
};

// Card skeleton for loading states
export const CardSkeleton = () => {
  return (
    <div className="card-skeleton">
      <SkeletonLoader height="120px" className="mb-3" />
      <SkeletonLoader width="80%" height="16px" className="mb-2" />
      <SkeletonLoader width="60%" height="14px" />
    </div>
  );
};
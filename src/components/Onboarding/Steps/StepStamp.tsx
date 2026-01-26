import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import type { StepProps } from '../types';
import LangIDCard from '../LangIDCard';
import { VocabGrabLogo } from '../../Common/VocabGrabLogo';

const StepStamp: React.FC<StepProps> = ({ data }) => {
    const navigate = useNavigate();

    useEffect(() => {
        const timer = setTimeout(() => {
            navigate('/dashboard');
        }, 3000); // 3s delay before redirect
        return () => clearTimeout(timer);
    }, [navigate]);

    // Animation Variants
    const shakeVariants = {
        initial: { x: 0 },
        shake: {
            x: [-2, 4, -4, 4, -2, 0],
            transition: { duration: 0.4, delay: 1.0 } // Shake exactly when stamp hits (1.0s delay)
        }
    };

    const stampVariants = {
        hidden: { scale: 2, opacity: 0 },
        visible: {
            scale: 1,
            opacity: 1,
            transition: {
                delay: 1.0, // Waits 1s
                type: "spring",
                stiffness: 300,
                damping: 15
            }
        }
    };

    return (
        <div className="flex flex-col items-center justify-center h-full w-full relative">

            {/* The Scaled ID Card */}
            <motion.div
                initial={{ scale: 0.8, opacity: 0, y: 50 }}
                animate={{ scale: 1.2, opacity: 1, y: 0 }}
                transition={{ duration: 0.8, ease: "easeOut" }}
                className="relative z-10"
            >
                <motion.div
                    variants={shakeVariants}
                    initial="initial"
                    animate="shake"
                >
                    <LangIDCard data={data} className="w-[400px] shadow-2xl" />
                </motion.div>

                {/* The Stamp Overlay */}
                <motion.div
                    variants={stampVariants}
                    initial="hidden"
                    animate="visible"
                    className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 pointer-events-none"
                >
                    <div className="bg-primary/90 text-white font-black border-4 border-white p-4 rounded-xl rotate-[-15deg] shadow-lg backdrop-blur-sm flex items-center gap-2">
                        <VocabGrabLogo type="icon" size="small" className="w-8 h-8 text-white" />
                        <span className="text-2xl tracking-widest uppercase">Approved</span>
                    </div>
                </motion.div>

            </motion.div>

            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 2.5 }}
                className="absolute bottom-10 text-text-muted font-mono text-xs uppercase tracking-widest"
            >
                Constructing Dashboard Interface...
            </motion.div>

        </div>
    );
};
export default StepStamp;

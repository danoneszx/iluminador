'use client';

import { ReactNode } from 'react';
import { motion } from 'framer-motion';
import StageLights3D from '@/app/components/StageLights3D';

export default function Console3DLayout({
  active,
  intensity,
  children,
}: {
  active: boolean;
  intensity: number;
  children: ReactNode;
}) {
  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="min-h-screen w-full overflow-hidden bg-[#050505] text-white"
    >
      <StageLights3D active={active} intensity={intensity} />

      <div className="relative z-10 pointer-events-auto">
        <div
          aria-hidden
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'radial-gradient(ellipse at top, rgba(0,255,255,0.05) 0%, rgba(0,0,0,0) 55%), rgba(0,0,0,0)',
          }}
        />

        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.5 }}
          style={{
            position: 'relative',
            width: 'min(1100px, 100%)',
            margin: '0 auto',
            padding: '40px 24px 80px',
          }}
        >
          {children}
        </motion.div>
      </div>
    </motion.div>
  );
}

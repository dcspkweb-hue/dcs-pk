import React from 'react';
import CyberServiceWheel from './CyberServiceWheel';

interface LazyCyberServiceWheelProps {
  services?: any[];
}

export default function LazyCyberServiceWheel({ services }: LazyCyberServiceWheelProps) {
  return <CyberServiceWheel services={services} />;
}

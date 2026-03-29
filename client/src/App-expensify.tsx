import React, { useState } from 'react';
import PremiumDashboard from './components/PremiumDashboard';
import PremiumSmartScanModal from './components/PremiumSmartScanModal';

const AppExpensify: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <>
      <PremiumDashboard onNewExpense={() => setIsModalOpen(true)} />
      <PremiumSmartScanModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </>
  );
};

export default AppExpensify;

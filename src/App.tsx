import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Header } from './components/Header';
import { MobileFrame } from './components/MobileFrame';
import { WorkerDirectoryModal } from './components/WorkerDirectoryModal';
import { LoginScreen } from './screens/LoginScreen';
import { WaitingApprovalScreen } from './screens/WaitingApprovalScreen';
import { OwnerHomeScreen } from './screens/OwnerHomeScreen';
import { ChiefEngineerHomeScreen } from './screens/ChiefEngineerHomeScreen';
import { EngineerHomeScreen } from './screens/EngineerHomeScreen';
import { AccountantHomeScreen } from './screens/AccountantHomeScreen';
import { Worker } from './types';

const MainContent: React.FC = () => {
  const { currentUser } = useApp();
  const [isWorkerModalOpen, setIsWorkerModalOpen] = useState(false);
  const [workerSelectCallback, setWorkerSelectCallback] = useState<((worker: Worker) => void) | undefined>(undefined);

  const openWorkerModalWithCallback = (onSelect?: (worker: Worker) => void) => {
    setWorkerSelectCallback(() => onSelect);
    setIsWorkerModalOpen(true);
  };

  // 1. Not Logged In -> Login Screen
  if (!currentUser) {
    return <LoginScreen />;
  }

  const userRoleLower = currentUser.role ? String(currentUser.role).toLowerCase() : '';
  const isOwner = userRoleLower === 'owner';

  // 2. User Status == 'pending' and NOT Owner -> Waiting Approval Screen
  if (currentUser.status === 'pending' && !isOwner) {
    return <WaitingApprovalScreen />;
  }

  // 3. User Status == 'approved' or Owner -> Route strictly to their Role Dashboard
  const renderRoleDashboard = () => {
    switch (userRoleLower) {
      case 'owner':
        return <OwnerHomeScreen />;
      case 'chiefengineer':
        return <ChiefEngineerHomeScreen onOpenWorkerDirectory={openWorkerModalWithCallback} />;
      case 'siteengineer':
        return <EngineerHomeScreen onOpenWorkerDirectory={openWorkerModalWithCallback} />;
      case 'accountant':
        return <AccountantHomeScreen />;
      default:
        return <OwnerHomeScreen />;
    }
  };

  return (
    <MobileFrame>
      <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans dir-rtl select-none">
        <Header onOpenWorkerDirectory={() => openWorkerModalWithCallback()} />
        <main className="flex-1 pb-12">{renderRoleDashboard()}</main>

        <WorkerDirectoryModal
          isOpen={isWorkerModalOpen}
          onClose={() => setIsWorkerModalOpen(false)}
          onSelectWorkerForPayment={workerSelectCallback}
        />
      </div>
    </MobileFrame>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MainContent />
    </AppProvider>
  );
}

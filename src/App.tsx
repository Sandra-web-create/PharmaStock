/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { BottomNav } from './components/BottomNav';
import { ScrollToTopButton } from './components/ScrollToTopButton';
import { TopBar } from './components/TopBar';
import {
  INITIAL_FORECASTS,
  INITIAL_MEDICINES,
  INITIAL_MOVEMENTS,
  INITIAL_RESTOCK_QUEUE,
  INITIAL_SALES,
  INITIAL_SETTINGS,
  INITIAL_SUPPLIERS,
  INITIAL_USERS,
} from './data/pharmacyData';
import { AiPredictionsScreen } from './screens/AiPredictionsScreen';
import { HomeScreen } from './screens/HomeScreen';
import { LoginScreen } from './screens/LoginScreen';
import { MedicinesFullScreen } from './screens/MedicinesFullScreen';
import { MedicinesSimplifiedScreen } from './screens/MedicinesSimplifiedScreen';
import { MoreScreen } from './screens/MoreScreen';
import { ReportsScreen } from './screens/ReportsScreen';
import { SalesScreen } from './screens/SalesScreen';
import { SettingsScreen } from './screens/SettingsScreen';
import { StockManagementScreen } from './screens/StockManagementScreen';
import { SuppliersScreen } from './screens/SuppliersScreen';
import { UsersScreen } from './screens/UsersScreen';
import {
  ForecastRecommendation,
  Medicine,
  PharmacySettings,
  PharmacyUser,
  RestockOrderItem,
  SaleLineItem,
  SaleRecord,
  SCREEN_TITLES,
  ScreenId,
  StockMovement,
  Supplier,
  TransitionType,
} from './types';

function nowTimeString(): string {
  const d = new Date();
  return d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
}

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<ScreenId>('connexion');
  const [history, setHistory] = useState<ScreenId[]>([]);
  const [transitionType, setTransitionType] = useState<TransitionType>('none');

  const [medicines, setMedicines] = useState<Medicine[]>(INITIAL_MEDICINES);
  const [sales, setSales] = useState<SaleRecord[]>(INITIAL_SALES);
  const [forecasts, setForecasts] =
    useState<ForecastRecommendation[]>(INITIAL_FORECASTS);
  const [suppliers, setSuppliers] = useState<Supplier[]>(INITIAL_SUPPLIERS);
  const [restockQueue, setRestockQueue] =
    useState<RestockOrderItem[]>(INITIAL_RESTOCK_QUEUE);
  const [movements, setMovements] =
    useState<StockMovement[]>(INITIAL_MOVEMENTS);
  const [users, setUsers] = useState<PharmacyUser[]>(INITIAL_USERS);
  const [currentUserId, setCurrentUserId] = useState<string>(INITIAL_USERS[0].id);
  const [settings, setSettings] = useState<PharmacySettings>(INITIAL_SETTINGS);

  const currentUser =
    users.find((u) => u.id === currentUserId) ?? users[0];

  useEffect(() => {
    document.title = SCREEN_TITLES[currentScreen];
  }, [currentScreen]);

  const navigate = useCallback(
    (screen: ScreenId, transition: TransitionType) => {
      if (screen === currentScreen) return;
      if (screen === 'utilisateurs' && currentUser.role !== 'Administrateur') {
        return;
      }
      if (
        screen === 'gestion-stock' &&
        currentUser.role !== 'Gestionnaire de stock'
      ) {
        return;
      }
      if (screen === 'connexion') {
        setHistory([]);
      } else {
        setHistory((prev) => [...prev.slice(-15), currentScreen]);
      }
      setTransitionType(transition);
      setCurrentScreen(screen);
      window.scrollTo({ top: 0, behavior: 'auto' });
    },
    [currentScreen, currentUser.role]
  );

  const handleBack = useCallback(() => {
    setTransitionType('push_back');
    if (history.length > 0) {
      const previous = history[history.length - 1];
      setHistory((prev) => prev.slice(0, -1));
      setCurrentScreen(previous);
    } else if (currentScreen !== 'accueil') {
      setCurrentScreen('accueil');
    } else {
      setCurrentScreen('connexion');
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [history, currentScreen]);

  const handleAddMedicine = (med: Omit<Medicine, 'id'>) => {
    const newMed: Medicine = {
      ...med,
      id: `med-${Date.now()}`,
    };
    setMedicines((prev) => [newMed, ...prev]);
    setMovements((prev) => [
      {
        id: `mv-${Date.now()}`,
        medicineName: newMed.name,
        type: 'Entrée',
        quantityDelta: newMed.stock,
        reason: 'Création référence catalogue',
        timestamp: nowTimeString(),
        operator: currentUser.fullName,
      },
      ...prev,
    ]);
  };

  const handleAdjustStock = (
    medicineId: string,
    delta: number,
    reason: string
  ) => {
    const target = medicines.find((m) => m.id === medicineId);
    if (!target) return;
    const nextStock = Math.max(0, target.stock + delta);
    const actualDelta = nextStock - target.stock;
    if (actualDelta === 0) return;

    setMedicines((prev) =>
      prev.map((m) => (m.id === medicineId ? { ...m, stock: nextStock } : m))
    );
    setMovements((prev) => [
      {
        id: `mv-${Date.now()}`,
        medicineName: target.name,
        type: 'Ajustement',
        quantityDelta: actualDelta,
        reason,
        timestamp: nowTimeString(),
        operator: currentUser.fullName,
      },
      ...prev,
    ]);
  };

  const handleCompleteSale = (
    items: SaleLineItem[],
    type: SaleRecord['type'],
    paymentMethod: SaleRecord['paymentMethod']
  ) => {
    const total = items.reduce(
      (sum, item) => sum + item.quantity * item.unitPrice,
      0
    );
    const refNumber = `VT-2026-${String(843 + sales.length).padStart(4, '0')}`;
    const time = nowTimeString();

    const newSale: SaleRecord = {
      id: `sale-${Date.now()}`,
      reference: refNumber,
      time,
      date: '2026-11-26',
      items,
      total,
      type,
      pharmacist: currentUser.fullName,
      paymentMethod,
    };

    setSales((prev) => [newSale, ...prev]);

    setMedicines((prev) =>
      prev.map((med) => {
        const sold = items.find((i) => i.medicineId === med.id);
        if (!sold) return med;
        return {
          ...med,
          stock: Math.max(0, med.stock - sold.quantity),
        };
      })
    );

    const newMovements: StockMovement[] = items.map((item, idx) => ({
      id: `mv-${Date.now()}-${idx}`,
      medicineName: item.name,
      type: 'Sortie',
      quantityDelta: -item.quantity,
      reason: `Vente ${refNumber}`,
      timestamp: time,
      operator: currentUser.fullName,
    }));
    setMovements((prev) => [...newMovements, ...prev]);
  };

  const handleApplyRecommendation = (forecastId: string) => {
    if (currentUser.role !== 'Gestionnaire de stock') return;
    const fc = forecasts.find((f) => f.id === forecastId);
    if (!fc || fc.applied) return;

    setForecasts((prev) =>
      prev.map((f) => (f.id === forecastId ? { ...f, applied: true } : f))
    );

    const med = medicines.find((m) => m.id === fc.medicineId);
    setRestockQueue((prev) => {
      const existing = prev.find(
        (r) => r.medicineId === fc.medicineId && r.status === 'À commander'
      );
      if (existing) {
        return prev.map((r) =>
          r.id === existing.id
            ? { ...r, orderQty: Math.max(r.orderQty, fc.recommendedOrderQty) }
            : r
        );
      }
      return [
        {
          id: `ro-${Date.now()}`,
          medicineId: fc.medicineId,
          medicineName: fc.medicineName,
          cip13: med?.cip13 ?? '3400900000000',
          supplierName: 'OCP Répartition',
          currentStock: med?.stock ?? fc.currentStock,
          orderQty: fc.recommendedOrderQty,
          unitCost: med ? Math.round(med.unitPrice * 0.68) : 2100,
          status: 'À commander',
        },
        ...prev,
      ];
    });
  };

  const handleUpdateOrderQty = (orderId: string, delta: number) => {
    if (currentUser.role !== 'Gestionnaire de stock') return;
    setRestockQueue((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? { ...o, orderQty: Math.max(5, o.orderQty + delta) }
          : o
      )
    );
  };

  const handleConfirmOrder = (orderId: string) => {
    if (currentUser.role !== 'Gestionnaire de stock') return;
    setRestockQueue((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: 'En transit' } : o))
    );
  };

  const handleReceiveOrder = (orderId: string) => {
    if (currentUser.role !== 'Gestionnaire de stock') return;
    const order = restockQueue.find((o) => o.id === orderId);
    if (!order || order.status === 'Reçu') return;

    setRestockQueue((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: 'Reçu' } : o))
    );
    setMedicines((prev) =>
      prev.map((m) =>
        m.id === order.medicineId
          ? { ...m, stock: m.stock + order.orderQty }
          : m
      )
    );
    setMovements((prev) => [
      {
        id: `mv-${Date.now()}`,
        medicineName: order.medicineName,
        type: 'Entrée',
        quantityDelta: order.orderQty,
        reason: `Réception ${order.supplierName}`,
        timestamp: nowTimeString(),
        operator: currentUser.fullName,
      },
      ...prev,
    ]);
  };

  const handlePlaceSupplierOrder = (supplierId: string) => {
    setSuppliers((prev) =>
      prev.map((s) =>
        s.id === supplierId ? { ...s, activeOrders: s.activeOrders + 1 } : s
      )
    );
  };

  const handleToggleUserActive = (userId: string) => {
    if (currentUser.role !== 'Administrateur') return;
    setUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, active: !u.active } : u))
    );
  };

  const handleAddUser = (user: Omit<PharmacyUser, 'id' | 'lastSeen'>) => {
    if (currentUser.role !== 'Administrateur') return;
    setUsers((prev) => [
      ...prev,
      {
        ...user,
        id: `usr-${Date.now()}`,
        lastSeen: 'À l’instant',
      },
    ]);
  };

  const handleUpdateUser = (
    userId: string,
    updates: Pick<PharmacyUser, 'fullName' | 'phone' | 'role'>
  ) => {
    if (currentUser.role !== 'Administrateur') return;
    setUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, ...updates } : u))
    );
  };

  const pendingRestockCount = restockQueue.filter(
    (r) => r.status === 'À commander'
  ).length;

  const getMotionProps = () => {
    if (transitionType === 'none') {
      return {
        initial: { opacity: 1, x: 0 },
        animate: { opacity: 1, x: 0 },
        exit: { opacity: 1, x: 0 },
        transition: { duration: 0 },
      };
    }
    const offset = transitionType === 'push' ? 24 : -24;
    return {
      initial: { opacity: 0, x: offset },
      animate: { opacity: 1, x: 0 },
      exit: { opacity: 0, x: -offset / 2 },
      transition: { duration: 0.18, ease: [0.16, 1, 0.3, 1] as const },
    };
  };

  if (currentScreen === 'connexion') {
    return (
      <AnimatePresence mode="wait">
        <motion.div key="connexion" {...getMotionProps()}>
          <LoginScreen
            pharmacyName={settings.pharmacyName}
            users={users}
            selectedUserId={currentUserId}
            onSelectUser={setCurrentUserId}
            onNavigate={navigate}
          />
        </motion.div>
      </AnimatePresence>
    );
  }

  return (
    <div className="min-h-screen bg-[#F6F8F7] pharmacy-bg-pattern text-[#0F1C18] pb-24">
      <TopBar
        currentScreen={currentScreen}
        pharmacyName={settings.pharmacyName}
        currentUser={currentUser}
        onBack={handleBack}
        onNavigate={navigate}
      />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <AnimatePresence mode="wait">
          <motion.div key={currentScreen} {...getMotionProps()}>
            {currentScreen === 'accueil' && (
              <HomeScreen
                pharmacyName={settings.pharmacyName}
                currentUserName={currentUser.fullName}
                currentUserRole={currentUser.role}
                medicines={medicines}
                sales={sales}
                restockPendingCount={pendingRestockCount}
                onNavigate={navigate}
              />
            )}

            {currentScreen === 'medicaments-simplifie' && (
              <MedicinesSimplifiedScreen
                medicines={medicines}
                onAddMedicine={handleAddMedicine}
                onNavigate={navigate}
              />
            )}

            {currentScreen === 'medicaments-complet' && (
              <MedicinesFullScreen
                medicines={medicines}
                onAdjustStock={handleAdjustStock}
                onNavigate={navigate}
              />
            )}

            {currentScreen === 'ventes' && (
              <SalesScreen
                medicines={medicines}
                sales={sales}
                onCompleteSale={handleCompleteSale}
              />
            )}

            {currentScreen === 'ia-predictions' && (
              <AiPredictionsScreen
                currentUserRole={currentUser.role}
                forecasts={forecasts}
                onApplyRecommendation={handleApplyRecommendation}
                onNavigate={navigate}
              />
            )}

            {currentScreen === 'plus' && (
              <MoreScreen
                currentUser={currentUser}
                suppliersCount={suppliers.length}
                pendingRestockCount={pendingRestockCount}
                usersCount={users.length}
                onNavigate={navigate}
              />
            )}

            {currentScreen === 'fournisseurs' && (
              <SuppliersScreen
                suppliers={suppliers}
                onNavigate={navigate}
                onPlaceSupplierOrder={handlePlaceSupplierOrder}
              />
            )}

            {currentScreen === 'rapports' && (
              <ReportsScreen
                medicines={medicines}
                sales={sales}
                onNavigate={navigate}
              />
            )}

            {currentScreen === 'gestion-stock' && (
              <StockManagementScreen
                currentUser={currentUser}
                restockQueue={restockQueue}
                movements={movements}
                onUpdateOrderQty={handleUpdateOrderQty}
                onConfirmOrder={handleConfirmOrder}
                onReceiveOrder={handleReceiveOrder}
                onNavigate={navigate}
              />
            )}

            {currentScreen === 'parametres' && (
              <SettingsScreen
                settings={settings}
                currentUser={currentUser}
                usersCount={users.length}
                onUpdateSettings={setSettings}
                onNavigate={navigate}
              />
            )}

            {currentScreen === 'utilisateurs' && (
              <UsersScreen
                currentUser={currentUser}
                users={users}
                onToggleUserActive={handleToggleUserActive}
                onAddUser={handleAddUser}
                onUpdateUser={handleUpdateUser}
                onNavigate={navigate}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      <ScrollToTopButton bottomClassName="bottom-20" />
      <BottomNav currentScreen={currentScreen} onNavigate={navigate} />
    </div>
  );
}

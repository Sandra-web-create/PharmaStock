import React, { useState } from 'react';
import { ArrowLeft, Check, Lock, Minus, Plus, Truck } from 'lucide-react';
import {
  PharmacyUser,
  RestockOrderItem,
  ScreenId,
  StockMovement,
  TransitionType,
} from '../types';

interface StockManagementScreenProps {
  currentUser: PharmacyUser;
  restockQueue: RestockOrderItem[];
  movements: StockMovement[];
  onUpdateOrderQty: (orderId: string, delta: number) => void;
  onConfirmOrder: (orderId: string) => void;
  onReceiveOrder: (orderId: string) => void;
  onNavigate: (screen: ScreenId, transition: TransitionType) => void;
}

export const StockManagementScreen: React.FC<StockManagementScreenProps> = ({
  currentUser,
  restockQueue,
  movements,
  onUpdateOrderQty,
  onConfirmOrder,
  onReceiveOrder,
  onNavigate,
}) => {
  const [tab, setTab] = useState<'restock' | 'movements'>('restock');

  if (currentUser.role !== 'Gestionnaire de stock') {
    return (
      <div className="max-w-xl mx-auto space-y-6 py-8">
        <button
          type="button"
          onClick={() => onNavigate('plus', 'push_back')}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0D6E52] hover:underline cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Retour à Plus</span>
        </button>

        <div className="bg-white border border-[#E2E8E5] rounded-2xl p-6 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-[#FEF2F2] text-[#B91C1C] flex items-center justify-center mx-auto">
            <Lock className="w-5 h-5" />
          </div>
          <h1 className="text-xl font-bold text-[#0F1C18]">
            Accès réservé au gestionnaire de stock
          </h1>
          <p className="text-sm text-[#5C6F67]">
            Votre profil actuel ({currentUser.role}) ne permet pas d’accéder au module Gestion du stock.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <button
            type="button"
            onClick={() => onNavigate('plus', 'push_back')}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0D6E52] hover:underline mb-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Retour à Plus</span>
          </button>
          <h1 className="text-2xl font-bold tracking-tight text-[#0F1C18]">
            Gestion du stock & Réassort
          </h1>
        </div>

        <div className="inline-flex items-center gap-1 p-1 bg-white border border-[#E2E8E5] rounded-xl self-start">
          <button
            type="button"
            onClick={() => setTab('restock')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
              tab === 'restock'
                ? 'bg-[#0D6E52] text-white'
                : 'text-[#5C6F67] hover:text-[#0F1C18]'
            }`}
          >
            File de réassort ({restockQueue.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('movements')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
              tab === 'movements'
                ? 'bg-[#0D6E52] text-white'
                : 'text-[#5C6F67] hover:text-[#0F1C18]'
            }`}
          >
            Journal des mouvements ({movements.length})
          </button>
        </div>
      </div>

      {tab === 'restock' ? (
        <div className="space-y-3">
          {restockQueue.map((order) => (
            <div
              key={order.id}
              className="bg-white border border-[#E2E8E5] rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1 min-w-0">
                <p className="text-base font-semibold text-[#0F1C18]">
                  {order.medicineName}
                </p>
                <p className="text-xs text-[#5C6F67]">
                  <span className="font-mono tabular-nums">{order.cip13}</span>
                  {' · '}
                  {order.supplierName}
                  {' · '}
                  Stock actuel :{' '}
                  <span className="font-mono tabular-nums font-semibold text-[#B45309]">
                    {order.currentStock}
                  </span>
                </p>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
                {order.status === 'À commander' && (
                  <div className="inline-flex items-center gap-1.5">
                    <button
                      type="button"
                      aria-label={`Diminuer quantité ${order.medicineName}`}
                      onClick={() => onUpdateOrderQty(order.id, -5)}
                      className="w-8 h-8 flex items-center justify-center rounded-lg border border-[#D4DFDA] text-[#4A5D55] cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-12 text-center text-sm font-mono tabular-nums font-semibold">
                      {order.orderQty}
                    </span>
                    <button
                      type="button"
                      aria-label={`Augmenter quantité ${order.medicineName}`}
                      onClick={() => onUpdateOrderQty(order.id, 5)}
                      className="w-8 h-8 flex items-center justify-center rounded-lg border border-[#D4DFDA] text-[#4A5D55] cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}

                {order.status === 'À commander' && (
                  <button
                    type="button"
                    onClick={() => onConfirmOrder(order.id)}
                    className="px-4 py-2 text-xs font-semibold text-white bg-[#0D6E52] hover:bg-[#09553F] rounded-xl transition-colors whitespace-nowrap cursor-pointer"
                  >
                    Commander
                  </button>
                )}

                {order.status === 'En transit' && (
                  <button
                    type="button"
                    onClick={() => onReceiveOrder(order.id)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#0D6E52] bg-[#EAF4F0] hover:bg-[#DCEEE7] rounded-xl transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <Truck className="w-3.5 h-3.5" />
                    <span>Réceptionner (+{order.orderQty})</span>
                  </button>
                )}

                {order.status === 'Reçu' && (
                  <span className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#15803D] bg-[#ECFDF3] border border-[#BBF7D0] rounded-xl whitespace-nowrap">
                    <Check className="w-3.5 h-3.5" />
                    <span>Réceptionné</span>
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white border border-[#E2E8E5] rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#E2E8E5] bg-[#F9FBFA] text-xs font-semibold text-[#4A5D55]">
                  <th className="py-3 px-4">Heure</th>
                  <th className="py-3 px-4">Spécialité</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">Motif</th>
                  <th className="py-3 px-4">Opérateur</th>
                  <th className="py-3 px-4 text-right">Variation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFF3F1]">
                {movements.map((mv) => (
                  <tr key={mv.id} className="hover:bg-[#F9FBFA]">
                    <td className="py-3 px-4 font-mono text-xs text-[#5C6F67] tabular-nums whitespace-nowrap">
                      {mv.timestamp}
                    </td>
                    <td className="py-3 px-4 font-medium text-[#0F1C18]">
                      {mv.medicineName}
                    </td>
                    <td className="py-3 px-4 text-xs text-[#4A5D55] whitespace-nowrap">
                      {mv.type}
                    </td>
                    <td className="py-3 px-4 text-xs text-[#5C6F67]">
                      {mv.reason}
                    </td>
                    <td className="py-3 px-4 text-xs text-[#4A5D55] whitespace-nowrap">
                      {mv.operator}
                    </td>
                    <td
                      className={`py-3 px-4 text-right font-mono tabular-nums font-semibold whitespace-nowrap ${
                        mv.quantityDelta >= 0 ? 'text-[#15803D]' : 'text-[#B45309]'
                      }`}
                    >
                      {mv.quantityDelta >= 0 ? `+${mv.quantityDelta}` : mv.quantityDelta}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export type ScreenId =
  | 'connexion'
  | 'accueil'
  | 'medicaments-simplifie'
  | 'medicaments-complet'
  | 'ventes'
  | 'ia-predictions'
  | 'plus'
  | 'fournisseurs'
  | 'rapports'
  | 'gestion-stock'
  | 'parametres'
  | 'utilisateurs';

export type TransitionType = 'push' | 'push_back' | 'none';

export const SCREEN_TITLES: Record<ScreenId, string> = {
  'connexion': 'Connexion (Minimaliste) — PharmaStock AI',
  'accueil': 'Accueil (Simplifié) — PharmaStock AI',
  'medicaments-simplifie': 'Médicaments (Simplifié) — PharmaStock AI',
  'medicaments-complet': 'Médicaments - PharmaStock AI',
  'ventes': 'Ventes (Simplifié) — PharmaStock AI',
  'ia-predictions': 'Intelligence Artificielle (Simplifié) — PharmaStock AI',
  'plus': 'Plus — PharmaStock AI',
  'fournisseurs': 'Fournisseurs (Simplifié) — PharmaStock AI',
  'rapports': 'Rapports et statistiques — PharmaStock AI',
  'gestion-stock': 'Gestion du stock (Simplifié) — PharmaStock AI',
  'parametres': 'Paramètres (Simplifié) — PharmaStock AI',
  'utilisateurs': 'Gestion des utilisateurs — PharmaStock AI',
};

export type StockStatus = 'En stock' | 'Stock faible' | 'Critique';

export interface Medicine {
  id: string;
  cip13: string;
  name: string;
  dosage: string;
  category: 'Antalgiques' | 'Antibiotiques' | 'Cardiologie' | 'Digestif' | 'Respiratoire' | 'Endocrinologie';
  laboratory: string;
  stock: number;
  minThreshold: number;
  unitPrice: number;
  expiryDate: string;
  lotNumber: string;
  prescriptionRequired: boolean;
  aisle: string;
}

export interface SaleLineItem {
  medicineId: string;
  name: string;
  quantity: number;
  unitPrice: number;
}

export interface SaleRecord {
  id: string;
  reference: string;
  time: string;
  date: string;
  items: SaleLineItem[];
  total: number;
  type: 'Ordonnance' | 'Vente libre';
  pharmacist: string;
  paymentMethod: 'Carte' | 'Tiers payant' | 'Espèces';
}

export interface ForecastRecommendation {
  id: string;
  medicineId: string;
  medicineName: string;
  currentStock: number;
  predictedDemand7d: number;
  predictedDemand14d: number;
  predictedDemand30d: number;
  recommendedOrderQty: number;
  confidence: number;
  driver: string;
  urgency: 'Haute' | 'Modérée' | 'Normale';
  applied: boolean;
}

export interface Supplier {
  id: string;
  name: string;
  specialty: string;
  leadTimeHours: number;
  activeOrders: number;
  lastDelivery: string;
  phone: string;
  email: string;
  reliability: number;
}

export interface RestockOrderItem {
  id: string;
  medicineId: string;
  medicineName: string;
  cip13: string;
  supplierName: string;
  currentStock: number;
  orderQty: number;
  unitCost: number;
  status: 'À commander' | 'En transit' | 'Reçu';
}

export interface StockMovement {
  id: string;
  medicineName: string;
  type: 'Entrée' | 'Sortie' | 'Ajustement';
  quantityDelta: number;
  reason: string;
  timestamp: string;
  operator: string;
}

export type UserRole = 'Administrateur' | 'Gestionnaire de stock' | 'Vendeur';

export interface PharmacyUser {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  role: UserRole;
  rppsOrCode: string;
  active: boolean;
  lastSeen: string;
}

export interface PharmacySettings {
  pharmacyName: string;
  rppsLead: string;
  lowStockAlerts: boolean;
  aiAutoRestock: boolean;
  autoPrintReceipt: boolean;
  expiryLeadDays: number;
}

export function formatFCFA(amount: number): string {
  return `${Math.round(amount).toLocaleString('fr-FR')} FCFA`;
}

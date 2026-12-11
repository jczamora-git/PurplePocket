import {
  Banknote,
  Briefcase,
  Coins,
  CreditCard,
  Landmark,
  PiggyBank,
  ShoppingBag,
  Smartphone,
  Vault,
  Wallet as WalletIcon,
} from 'lucide-react-native';
import React from 'react';
import { Wallet, WalletType } from '../types/finance';

export interface WalletColorOption {
  id: string;
  label: string;
  hex: string;
}

export const WALLET_COLOR_PALETTE: WalletColorOption[] = [
  { id: 'lavender', label: 'Lavender', hex: '#9FA1FF' },
  { id: 'blue', label: 'Blue', hex: '#6FA8FF' },
  { id: 'mint', label: 'Mint', hex: '#4CC99B' },
  { id: 'amber', label: 'Amber', hex: '#E6B35A' },
  { id: 'pink', label: 'Pink', hex: '#F27A90' },
  { id: 'violet', label: 'Violet', hex: '#7C7EE6' },
  { id: 'coral', label: 'Coral', hex: '#F4845F' },
  { id: 'charcoal', label: 'Charcoal', hex: '#3D3E58' },
];

export interface WalletIconOption {
  id: string;
  label: string;
  Icon: React.ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;
}

export const WALLET_ICON_OPTIONS: WalletIconOption[] = [
  { id: 'wallet', label: 'Wallet', Icon: WalletIcon },
  { id: 'landmark', label: 'Bank', Icon: Landmark },
  { id: 'banknote', label: 'Cash', Icon: Banknote },
  { id: 'smartphone', label: 'E-Wallet', Icon: Smartphone },
  { id: 'credit-card', label: 'Card', Icon: CreditCard },
  { id: 'vault', label: 'Savings', Icon: Vault },
  { id: 'coins', label: 'Coins', Icon: Coins },
  { id: 'briefcase', label: 'Work', Icon: Briefcase },
  { id: 'shopping-bag', label: 'Shop', Icon: ShoppingBag },
  { id: 'piggy-bank', label: 'Reserve', Icon: PiggyBank },
];

const ICON_MAP = new Map(WALLET_ICON_OPTIONS.map((o) => [o.id, o.Icon]));

export function getWalletIconComponent(
  iconId?: string,
  walletType?: WalletType
): React.ComponentType<{ size?: number; color?: string; strokeWidth?: number }> {
  if (iconId && ICON_MAP.has(iconId)) {
    return ICON_MAP.get(iconId)!;
  }
  if (walletType === 'bank') return Landmark;
  if (walletType === 'ewallet') return Smartphone;
  if (walletType === 'savings') return Vault;
  if (walletType === 'cash') return Banknote;
  return WalletIcon;
}

export function getWalletColor(accentColor?: string, fallback = '#9FA1FF'): string {
  if (accentColor && /^#[0-9A-Fa-f]{6}$/.test(accentColor)) {
    return accentColor;
  }
  return fallback;
}

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const clean = hex.replace('#', '');
  const num = parseInt(clean, 16);
  if (Number.isNaN(num)) return { r: 159, g: 161, b: 255 };
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

export function getContrastTextColor(hexColor: string): '#FFFFFF' | '#25243D' {
  const { r, g, b } = hexToRgb(hexColor);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.68 ? '#25243D' : '#FFFFFF';
}

export function getWalletSoftBg(hexColor: string, alpha = 0.16): string {
  const { r, g, b } = hexToRgb(hexColor);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function getWalletGradient(hexColor?: string): [string, string] {
  const base = getWalletColor(hexColor, '#9FA1FF');
  const { r, g, b } = hexToRgb(base);
  const darken = (v: number) => Math.max(18, Math.round(v * 0.42));
  const end = `#${[darken(r), darken(g), darken(b)]
    .map((v) => v.toString(16).padStart(2, '0'))
    .join('')}`;
  return [base, end];
}

export function getWalletAppearance(wallet: Pick<Wallet, 'icon' | 'type' | 'accentColor'>) {
  const color = getWalletColor(wallet.accentColor);
  return {
    color,
    softBg: getWalletSoftBg(color),
    contrastText: getContrastTextColor(color),
    gradient: getWalletGradient(color),
    Icon: getWalletIconComponent(wallet.icon, wallet.type),
  };
}

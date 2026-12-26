import {
  TbArrowBackUp,
  TbArrowsExchange,
  TbBarbell,
  TbBriefcase,
  TbCar,
  TbCash,
  TbChartLine,
  TbConfetti,
  TbCreditCard,
  TbDots,
  TbGift,
  TbHeartbeat,
  TbHome,
  TbPlane,
  TbReceipt,
  TbReceiptTax,
  TbRepeat,
  TbSchool,
  TbShoppingBag,
  TbShoppingCart,
  TbSparkles,
  TbToolsKitchen2,
  TbWallet
} from "react-icons/tb";

import type { IconType } from "react-icons";

// As chaves vêm das categorias salvas na API.
export const iconsByKey: Record<string, IconType> = {
  food: TbToolsKitchen2,
  cart: TbShoppingCart,
  home: TbHome,
  car: TbCar,
  health: TbHeartbeat,
  gym: TbBarbell,
  beauty: TbSparkles,
  fun: TbConfetti,
  education: TbSchool,
  subscription: TbRepeat,
  shopping: TbShoppingBag,
  bills: TbReceipt,
  travel: TbPlane,
  gift: TbGift,
  tax: TbReceiptTax,
  salary: TbCash,
  work: TbBriefcase,
  investment: TbChartLine,
  refund: TbArrowBackUp,
  transfer: TbArrowsExchange,
  invoice: TbCreditCard,
  account: TbWallet,
  other: TbDots
};

export const categoryIconKeys = Object.keys(iconsByKey).filter(
  (key) => !["transfer", "invoice", "account"].includes(key)
);

export const getCategoryIcon = (icon: string): IconType => iconsByKey[icon] || TbDots;

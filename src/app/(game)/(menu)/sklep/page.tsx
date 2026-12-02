import type { Metadata } from "next";
import { ShopView } from "@/components/shop/ShopView";

export const metadata: Metadata = {
  title: "Sklep",
  description: "Kupuj rękawice, spodenki, buty i dodatki za Cebuliony.",
  robots: { index: false, follow: false },
};

export default function ShopPage() {
  return <ShopView />;
}

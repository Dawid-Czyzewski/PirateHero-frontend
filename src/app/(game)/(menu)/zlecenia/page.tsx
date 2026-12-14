import type { Metadata } from "next";
import { QuestsView } from "@/components/quests/QuestsView";

export const metadata: Metadata = {
  title: "Zlecenia",
  description: "Wysyłaj zawodnika na zlecenia na czas po Cebuliony i doświadczenie.",
  robots: { index: false, follow: false },
};

export default function QuestsPage() {
  return <QuestsView />;
}

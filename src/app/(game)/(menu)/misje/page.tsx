import type { Metadata } from "next";
import { QuestsView } from "@/components/quests/QuestsView";

export const metadata: Metadata = {
  title: "Misje",
  description: "Wysyłaj zawodnika na misje na czas po doświadczenie, Cebuliony i przedmioty.",
  robots: { index: false, follow: false },
};

export default function QuestsPage() {
  return <QuestsView />;
}

"use client";

import { useId } from "react";
import { CharacterAvatar } from "@/components/character/avatar/CharacterAvatar";
import { LevelUpBurst } from "@/components/character/levelUp/LevelUpBurst";
import { LevelUpSummary } from "@/components/character/levelUp/LevelUpSummary";
import { Modal } from "@/components/ui/Modal";
import type { Appearance } from "@/modules/character/appearance";
import { LEVEL_UP_TITLE, type LevelUpNotice } from "@/modules/character/levelUp";

type LevelUpModalProps = {
  notice: LevelUpNotice;
  appearance: Appearance;
  onClose: () => void;
};

const PANEL = "w-full max-w-sm bg-coal animate-modal-in motion-reduce:animate-none";

const TITLE =
  "relative m-0 font-display text-4xl leading-none tracking-wider text-gold-light uppercase [text-shadow:0_3px_0_#5a0d12,0_0_18px_rgb(255_210_90/0.55)] sm:text-5xl";

const CONTINUE =
  "relative min-h-11 w-full -skew-x-12 bg-blood px-4 py-2 font-display text-xl tracking-wider text-white transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-light active:translate-y-px";

export function LevelUpModal({ notice, appearance, onClose }: LevelUpModalProps) {
  const titleId = useId();

  return (
    <Modal labelledBy={titleId} onClose={onClose} className={PANEL}>
      <section className="fl-card relative flex flex-col items-center gap-2 overflow-hidden px-5 pt-5 pb-4 text-center">
        <LevelUpBurst />
        <h2 id={titleId} className={TITLE}>
          {LEVEL_UP_TITLE}
        </h2>
        <p className="relative m-0 font-display text-7xl leading-none text-white tabular-nums [text-shadow:0_4px_0_#5a0d12] sm:text-8xl">
          <span className="sr-only">Poziom </span>
          {notice.to}
        </p>
        <CharacterAvatar appearance={appearance} className="relative h-[min(26dvh,13rem)] w-auto" sizes="160px" />
        <div className="relative w-full">
          <LevelUpSummary notice={notice} />
        </div>
        <button type="button" className={CONTINUE} onClick={onClose}>
          <span className="inline-block skew-x-12">Dalej</span>
        </button>
      </section>
    </Modal>
  );
}

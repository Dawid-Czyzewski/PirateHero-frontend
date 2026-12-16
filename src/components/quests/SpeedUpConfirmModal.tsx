"use client";

import { useId } from "react";
import { GameIcon } from "@/components/game/GameIcon";
import { PRIMARY_BUTTON, SECONDARY_BUTTON } from "@/components/quests/questStyles";
import { Modal } from "@/components/ui/Modal";
import { CURRENCY_ICON_SRC } from "@/modules/character/layerAssets";
import { QUEST_LABELS, speedUpConfirmLabel } from "@/modules/quests/quest";

type SpeedUpConfirmModalProps = { cost: number; goldTeeth: number; onConfirm: () => void; onCancel: () => void };

export function SpeedUpConfirmModal({ cost, goldTeeth, onConfirm, onCancel }: SpeedUpConfirmModalProps) {
  const titleId = useId();

  return (
    <Modal labelledBy={titleId} onClose={onCancel} className="w-full max-w-sm bg-coal animate-modal-in motion-reduce:animate-none">
      <section className="fl-card flex flex-col items-center gap-4 px-5 pt-5 pb-4 text-center">
        <h2 id={titleId} className="m-0 font-display text-3xl leading-none tracking-wider text-white uppercase">
          {QUEST_LABELS.speedUpTitle}
        </h2>
        <p className="m-0 font-cond text-lg text-white/85">Misja skończy się od razu, a nagrodę odbierzesz bez czekania.</p>
        <p className="m-0 flex items-center gap-2 font-cond text-xl font-bold text-gold-light tabular-nums">
          <span className="text-base text-white/85">Koszt w Złotych Zębach:</span>
          <GameIcon src={CURRENCY_ICON_SRC.goldTeeth} size={36} />
          {cost}
        </p>
        <p className="m-0 font-cond text-base text-white/70">Masz: {goldTeeth}</p>
        <div className="flex w-full flex-col gap-2">
          <button type="button" className={PRIMARY_BUTTON} onClick={onConfirm}>
            <span className="inline-block skew-x-12">{speedUpConfirmLabel(cost)}</span>
          </button>
          <button type="button" className={`${SECONDARY_BUTTON} sm:w-full`} onClick={onCancel}>
            {QUEST_LABELS.cancel}
          </button>
        </div>
      </section>
    </Modal>
  );
}

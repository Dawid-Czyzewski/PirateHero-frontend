"use client";

import { useId } from "react";
import { QuestRewards } from "@/components/quests/QuestRewards";
import { PRIMARY_BUTTON } from "@/components/quests/questStyles";
import { Modal } from "@/components/ui/Modal";
import { QUEST_LABELS, type QuestReward } from "@/modules/quests/quest";

type QuestRewardModalProps = { reward: QuestReward; onClose: () => void };

export function QuestRewardModal({ reward, onClose }: QuestRewardModalProps) {
  const titleId = useId();

  return (
    <Modal labelledBy={titleId} onClose={onClose} className="w-full max-w-sm bg-coal animate-modal-in motion-reduce:animate-none">
      <section className="fl-card flex flex-col items-center gap-4 px-5 pt-5 pb-4 text-center">
        <h2 id={titleId} className="m-0 font-display text-4xl leading-none tracking-wider text-gold-light uppercase [text-shadow:0_3px_0_#5a0d12]">
          {QUEST_LABELS.rewardTitle}
        </h2>
        <p className="m-0 font-cond text-base text-white/80">Twoja wypłata:</p>
        <QuestRewards reward={reward} size={48} className="justify-center text-2xl" />
        <button type="button" className={PRIMARY_BUTTON} onClick={onClose}>
          <span className="inline-block skew-x-12">{QUEST_LABELS.rewardConfirm}</span>
        </button>
      </section>
    </Modal>
  );
}

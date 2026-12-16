"use client";

import { useId } from "react";
import { ImageTitle } from "@/components/game/ImageTitle";
import { QuestRewards } from "@/components/quests/QuestRewards";
import { PRIMARY_BUTTON } from "@/components/quests/questStyles";
import { Modal } from "@/components/ui/Modal";
import type { EquippedItems } from "@/modules/character/item";
import { QUEST_DONE_TITLE } from "@/modules/character/layerAssets";
import { backpackPlaceLabel, QUEST_LABELS, type ClaimedReward } from "@/modules/quests/quest";

type QuestRewardModalProps = { reward: ClaimedReward; equipment: EquippedItems; onClose: () => void };

export function QuestRewardModal({ reward, equipment, onClose }: QuestRewardModalProps) {
  const titleId = useId();

  return (
    <Modal labelledBy={titleId} onClose={onClose} className="w-full max-w-sm bg-coal animate-modal-in motion-reduce:animate-none">
      <section className="fl-card flex flex-col items-center gap-4 px-5 pt-5 pb-4 text-center">
        <h2 id={titleId} className="m-0 w-full">
          <ImageTitle label={QUEST_LABELS.rewardTitle} art={QUEST_DONE_TITLE} className="w-[min(100%,16rem)]" />
        </h2>
        <p className="m-0 font-cond text-base text-white/80">Twoja wypłata:</p>
        <QuestRewards reward={reward} equipment={equipment} highlight="all" className="items-center gap-4" />
        {reward.backpackIndex === null ? null : <p className="m-0 font-cond text-base text-white/80">{backpackPlaceLabel(reward.backpackIndex)}</p>}
        <button type="button" data-initial-focus className={PRIMARY_BUTTON} onClick={onClose}>
          <span className="inline-block skew-x-12">{QUEST_LABELS.rewardConfirm}</span>
        </button>
      </section>
    </Modal>
  );
}

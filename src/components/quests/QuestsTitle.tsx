import { ImageTitle } from "@/components/game/ImageTitle";
import { QUESTS_HEADER } from "@/modules/character/layerAssets";
import { QUEST_LABELS } from "@/modules/quests/quest";

const QUESTS_TITLE_SIZE = "mt-3 w-[min(70%,12rem)] desk:mt-5 desk:w-[min(100%,16rem)]";

export function QuestsTitle() {
  return (
    <h1 className="m-0">
      <ImageTitle label={QUEST_LABELS.screen} art={QUESTS_HEADER} className={QUESTS_TITLE_SIZE} />
    </h1>
  );
}

import { ImageTitle } from "@/components/game/ImageTitle";
import { SHOP_HEADER } from "@/modules/character/layerAssets";

const SHOP_TITLE_SIZE = "mt-3 w-[min(70%,12rem)] desk:mt-5 desk:w-[min(100%,16rem)]";

export function ShopTitle() {
  return <ImageTitle label="Sklep" art={SHOP_HEADER} className={SHOP_TITLE_SIZE} />;
}

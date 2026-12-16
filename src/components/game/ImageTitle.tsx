import Image from "next/image";

type TitleArt = { src: string; width: number; height: number };

type ImageTitleProps = {
  label: string;
  art: TitleArt;
  className: string;
};

export function ImageTitle({ label, art, className }: ImageTitleProps) {
  return (
    <Image src={art.src} alt={label} width={art.width} height={art.height} priority className={`mx-auto h-auto ${className}`} />
  );
}

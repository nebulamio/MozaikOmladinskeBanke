import { useTranslation } from "react-i18next";
import { PauseIcon, PlayIcon } from "../icons";
import { useMosaicPause } from "./MosaicMotionContext";

/** Stoji na kockici koja se ne pomjera; kad je na uređaju uključeno manje pokreta, nema šta zaustaviti. */
export function MosaicPauseButton({ tileStyle }: { tileStyle: string }) {
  const { t } = useTranslation();
  const { isPaused, togglePause } = useMosaicPause();
  const label = t(isPaused ? "mosaic.play" : "mosaic.pause");
  const Icon = isPaused ? PlayIcon : PauseIcon;

  return (
    <button
      type="button"
      onClick={togglePause}
      aria-label={label}
      title={label}
      // Kockica je manja od prsta, pa se površina za dodir širi i oko nje.
      className={`absolute inset-0 grid place-items-center text-on-brand transition-colors after:absolute after:-inset-2.5 hover:bg-brand-strong focus-visible:outline-accent motion-reduce:hidden ${tileStyle}`}
    >
      <Icon className="size-3/5 max-h-7 max-w-7" />
    </button>
  );
}

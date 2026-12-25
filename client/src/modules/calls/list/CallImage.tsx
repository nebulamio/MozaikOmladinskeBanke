import type { PublicCall } from "@shared/api/callContract";
import { PageImageView } from "../../images/PageImageView";
import { GRANT_FILL_STYLE } from "../../../components/ui/grantStyles";

const CLOSED_STYLE = "bg-divider";

interface CallImageProps {
  call: Pick<PublicCall, "image" | "grantType">;
  /** Zatvoren poziv: crno-bijela, izblijedjela slika. */
  isClosed?: boolean;
  className?: string;
}

/** Slika poziva, a bez nje polje u boji njegovog granta; ukras uz naslov, pa je čitač ekrana preskače. */
export function CallImage({ call: { image, grantType }, isClosed = false, className = "" }: CallImageProps) {
  return (
    <div className={`relative overflow-hidden ${isClosed ? CLOSED_STYLE : GRANT_FILL_STYLE[grantType]} ${className}`}>
      {image && (
        <PageImageView
          image={image}
          alt=""
          className={`absolute inset-0 size-full object-cover ${isClosed ? "opacity-55 grayscale" : ""}`}
        />
      )}
    </div>
  );
}

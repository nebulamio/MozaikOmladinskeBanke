import { useState } from "react";

const INITIAL_HEIGHT = 420;

/** Tipke pritisnute u emailu ne stižu do prozora oko njega, pa se Escape prosljeđuje da ga zatvori. */
function forwardEscape(frame: HTMLIFrameElement): void {
  frame.contentDocument?.addEventListener("keydown", ({ key }) => {
    if (key === "Escape") frame.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }));
  });
}

/**
 * Email u svom dokumentu, da ga stilovi aplikacije ne mijenjaju. Skripte su zabranjene (`sandbox` bez `allow-scripts`);
 * `allow-same-origin` treba samo da se izmjeri visina.
 */
export function EmailFrame({ title, html }: { title: string; html: string }) {
  const [height, setHeight] = useState(INITIAL_HEIGHT);
  return (
    <div className="overflow-hidden rounded-field border border-divider">
      <iframe
        title={title}
        srcDoc={html}
        sandbox="allow-same-origin"
        style={{ height }}
        onLoad={({ currentTarget }) => {
          setHeight(currentTarget.contentDocument?.documentElement.scrollHeight ?? INITIAL_HEIGHT);
          forwardEscape(currentTarget);
        }}
        className="block w-full"
      />
    </div>
  );
}

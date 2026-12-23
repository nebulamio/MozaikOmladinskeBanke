import { forwardRef, type ComponentPropsWithoutRef } from "react";
import { INPUT_STYLE } from "./inputStyles";

const ROWS = 4;

export const TextArea = forwardRef<HTMLTextAreaElement, ComponentPropsWithoutRef<"textarea">>(function TextArea(props, ref) {
  return <textarea ref={ref} rows={ROWS} className={`${INPUT_STYLE} py-2.5`} {...props} />;
});

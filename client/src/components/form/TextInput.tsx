import { forwardRef, type ComponentPropsWithoutRef } from "react";
import { INPUT_STYLE } from "./inputStyles";

export const TextInput = forwardRef<HTMLInputElement, ComponentPropsWithoutRef<"input">>(function TextInput(props, ref) {
  return <input ref={ref} type="text" aria-required="true" className={INPUT_STYLE} {...props} />;
});

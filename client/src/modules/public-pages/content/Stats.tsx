import type { CSSProperties } from "react";
import { EditableList } from "../editor/EditableList";
import { PANEL_STYLE } from "./contentStyles";
import { StatTexts } from "./StatTexts";

/** Izgled koji je osoba izabrala. */
export interface StatsLook {
  box: CSSProperties;
  value: CSSProperties;
  label: CSSProperties;
}

export const createStat = () => ({ value: "", label: "" });

interface StatsProps {
  /** Putanja do niza brojki. */
  name: string;
  look: StatsLook;
}

/** Brojke u bloku. */
export function Stats({ name, look }: StatsProps) {
  return (
    <EditableList
      name={name}
      item="stat"
      createItem={createStat}
      className="grid w-full gap-3 sm:grid-cols-[repeat(auto-fit,minmax(min(12rem,100%),1fr))]"
      itemClassName={`space-y-1 p-4 ${PANEL_STYLE}`}
      itemStyle={look.box}
    >
      {(statName, index) => (
        <StatTexts
          name={statName}
          number={index + 1}
          value={{ className: "text-3xl", style: look.value }}
          label={{ style: look.label }}
        />
      )}
    </EditableList>
  );
}

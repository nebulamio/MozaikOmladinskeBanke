import { BLOCK_TYPE, type BlockType } from "@shared/constants/pageBlock.const";
import type { SelectSetting, SwitchSetting } from "../editor/settings.const";
import { SettingSelect } from "../editor/SettingSelect";
import { SettingSwitch } from "../editor/SettingSwitch";
import { ColumnCountSelect } from "./ColumnCountSelect";

/** Koje postavke ima koja vrsta; razmak ima svaka. */
const SETTINGS: Record<BlockType, { selects?: readonly SelectSetting[]; switches?: readonly SwitchSetting[] }> = {
  [BLOCK_TYPE.HEADING]: { selects: ["align"] },
  [BLOCK_TYPE.SUBHEADING]: { selects: ["align"] },
  [BLOCK_TYPE.TEXT]: { selects: ["align"] },
  [BLOCK_TYPE.IMAGE]: {},
  [BLOCK_TYPE.VIDEO]: { switches: ["isAutoplay"] },
  [BLOCK_TYPE.YOUTUBE]: { selects: ["size"], switches: ["isAutoplay"] },
  [BLOCK_TYPE.BUTTON]: { selects: ["variant", "align"], switches: ["isFullWidth"] },
  [BLOCK_TYPE.CARDS]: {},
  [BLOCK_TYPE.STATS]: { selects: ["tone", "align"] },
  [BLOCK_TYPE.STEPS]: { selects: ["direction"] },
  [BLOCK_TYPE.FAQ]: {},
  [BLOCK_TYPE.CHECKLIST]: {},
  [BLOCK_TYPE.TESTIMONIAL]: { selects: ["imagePosition"] },
  [BLOCK_TYPE.BANNER]: { selects: ["tone", "align"] },
  [BLOCK_TYPE.COLUMNS]: {},
};

/** `name` je putanja cijelog bloka. */
export function BlockSettings({ name, type }: { name: string; type: BlockType }) {
  const { selects = [], switches = [] } = SETTINGS[type];
  return (
    <div className="grid items-end gap-3 sm:grid-cols-[repeat(auto-fit,minmax(10rem,1fr))]">
      {type === BLOCK_TYPE.COLUMNS && <ColumnCountSelect name={`${name}.data.columns`} />}
      {selects.map((setting) => (
        <SettingSelect key={setting} name={`${name}.data.${setting}`} setting={setting} />
      ))}
      <SettingSelect name={`${name}.spacing`} setting="spacing" />
      {switches.map((setting) => (
        <SettingSwitch key={setting} name={`${name}.data.${setting}`} setting={setting} />
      ))}
    </div>
  );
}

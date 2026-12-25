import { BLOCK_TYPE, type BlockType } from "@shared/constants/pageBlock.const";
import { SettingColor } from "../editor/SettingColor";
import { SettingRadius } from "../editor/SettingRadius";
import { SettingSelect } from "../editor/SettingSelect";
import { SettingSwitch } from "../editor/SettingSwitch";
import type { ColorSetting, SelectSetting, SwitchSetting } from "../editor/settings.const";
import { ColumnCountSelect } from "./ColumnCountSelect";

interface TypeSettings {
  selects?: readonly SelectSetting[];
  switches?: readonly SwitchSetting[];
  /** `field` samo kad se polje zove drugačije nego postavka. */
  colors?: readonly { setting: ColorSetting; field?: string }[];
}

/** Koje postavke ima koja vrsta; razmak ima svaka. */
const SETTINGS: Record<BlockType, TypeSettings> = {
  [BLOCK_TYPE.HEADING]: { selects: ["align"] },
  [BLOCK_TYPE.SUBHEADING]: { selects: ["align"] },
  [BLOCK_TYPE.TEXT]: { selects: ["align"] },
  [BLOCK_TYPE.IMAGE]: {},
  [BLOCK_TYPE.VIDEO]: { switches: ["isAutoplay"] },
  [BLOCK_TYPE.YOUTUBE]: { selects: ["size"], switches: ["isAutoplay"] },
  [BLOCK_TYPE.BUTTON]: {
    selects: ["align"],
    switches: ["isFullWidth"],
    colors: [{ setting: "background" }, { setting: "textColor" }],
  },
  [BLOCK_TYPE.CARDS]: {},
  [BLOCK_TYPE.STATS]: {
    selects: ["align"],
    switches: ["isValueBold", "isValueItalic", "isLabelBold", "isLabelItalic"],
    colors: [{ setting: "statBackground", field: "background" }, { setting: "valueColor" }, { setting: "labelColor" }],
  },
  [BLOCK_TYPE.STEPS]: { selects: ["direction", "align"] },
  [BLOCK_TYPE.FAQ]: {},
  [BLOCK_TYPE.CHECKLIST]: { selects: ["align"] },
  [BLOCK_TYPE.TESTIMONIAL]: { selects: ["imagePosition"] },
  [BLOCK_TYPE.BANNER]: { selects: ["width", "align"], colors: [{ setting: "color" }] },
  [BLOCK_TYPE.ARTICLES]: { colors: [{ setting: "chipColor" }, { setting: "linkColor" }] },
  [BLOCK_TYPE.QUIZ]: {},
  [BLOCK_TYPE.COLUMNS]: {},
};

/** `name` je putanja cijelog bloka. */
export function BlockSettings({ name, type }: { name: string; type: BlockType }) {
  const { selects = [], switches = [], colors = [] } = SETTINGS[type];
  return (
    <div className="space-y-4">
      <div className="grid items-end gap-3 sm:grid-cols-[repeat(auto-fit,minmax(10rem,1fr))]">
        {type === BLOCK_TYPE.COLUMNS && <ColumnCountSelect name={`${name}.data.columns`} />}
        <SettingSelect name={`${name}.spacing`} setting="spacing" />
        {selects.map((setting) => (
          <SettingSelect key={setting} name={`${name}.data.${setting}`} setting={setting} />
        ))}
      </div>
      {switches.length > 0 && (
        <div className="flex flex-wrap gap-x-5">
          {switches.map((setting) => (
            <SettingSwitch key={setting} name={`${name}.data.${setting}`} setting={setting} />
          ))}
        </div>
      )}
      {colors.map(({ setting, field = setting }) => (
        <SettingColor key={setting} name={`${name}.data.${field}`} setting={setting} />
      ))}
      {type === BLOCK_TYPE.BUTTON && <SettingRadius name={`${name}.data.radius`} />}
    </div>
  );
}

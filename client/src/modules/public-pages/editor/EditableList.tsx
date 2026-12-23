import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useFieldArray } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { BLOCK_ITEM_COUNT_MAX } from "@shared/constants/pageBlock.const";
import { useAnnounce } from "../../../components/ui/Announcer";
import { BUTTON_STYLE } from "../../../components/ui/buttonStyles";
import { PlusIcon, TrashIcon } from "../../../components/ui/icons";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { useIsEditing, usePageValue } from "./PageContentContext";

interface EditableListProps {
  /** Putanja do niza. */
  name: string;
  as?: "ul" | "ol";
  /** Vrsta stavke, za nazive dugmadi. */
  item: "card" | "stat" | "step" | "question" | "requirement";
  /** Prazna stavka koju dugme „Dodaj“ upisuje. */
  createItem: () => object;
  className?: string;
  itemClassName?: string;
  itemStyle?: CSSProperties;
  /** Stavka bez teksta u ovom polju se posjetiocu ne prikazuje. */
  requiredField?: string;
  /** Dobija putanju stavke. */
  children: (itemName: string, index: number) => ReactNode;
}

/** Stavke koje se ponavljaju (kartice, brojke, koraci); u uređivanju se dodaju i brišu. */
export function EditableList(props: EditableListProps) {
  return useIsEditing() ? <ListEditor {...props} /> : <ListView {...props} />;
}

function ListView(props: EditableListProps) {
  const { name, as: Tag = "ul", className, itemClassName, itemStyle, requiredField, children } = props;
  const items = usePageValue<Record<string, unknown>[]>(name);
  return (
    <Tag className={className}>
      {items.map((item, index) =>
        requiredField && item[requiredField] === "" ? null : (
          <li key={index} className={itemClassName} style={itemStyle}>
            {children(`${name}.${index}`, index)}
          </li>
        ),
      )}
    </Tag>
  );
}

function ListEditor({ name, as: Tag = "ul", item, createItem, className, itemClassName, itemStyle, children }: EditableListProps) {
  const { t } = useTranslation(I18N_NAMESPACE.PUBLIC_PAGES);
  const { fields, append, remove } = useFieldArray({ name });
  const addButton = useRef<HTMLButtonElement>(null);
  const [message, setMessage] = useState("");
  useAnnounce(message);
  const isFull = fields.length >= BLOCK_ITEM_COUNT_MAX;

  return (
    <div className="w-full space-y-3">
      <Tag className={className}>
        {fields.map(({ id }, index) => (
          <li key={id} className={itemClassName} style={itemStyle}>
            {children(`${name}.${index}`, index)}
            {/* Zadnja stavka ostaje; bez nje bi na stranici stajao prazan blok. */}
            {fields.length > 1 && (
              <button
                type="button"
                onClick={() => {
                  remove(index);
                  setMessage(t("item.removed", { count: fields.length - 1 }));
                  addButton.current?.focus();
                }}
                className={`${BUTTON_STYLE.secondary} mt-2 text-sm`}
              >
                <TrashIcon />
                {t(`item.${item}.remove`, { number: index + 1 })}
              </button>
            )}
          </li>
        ))}
      </Tag>
      <button
        ref={addButton}
        type="button"
        aria-disabled={isFull}
        onClick={() => !isFull && append(createItem())}
        className={`${BUTTON_STYLE.secondary} text-sm`}
      >
        <PlusIcon className="size-4" />
        {t(`item.${item}.add`)}
      </button>
    </div>
  );
}

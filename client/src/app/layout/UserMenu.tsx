import { useEffect, useId, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import type { CurrentUser } from "@shared/api/authContract";
import { Avatar } from "../../components/ui/Avatar";
import { fullName } from "../../modules/access/fullName";
import { SignOutButton } from "../../modules/auth/components/SignOutButton";

/** Prijavljena osoba: ime, email i odjava. */
export function UserMenu({ user }: { user: CurrentUser }) {
  const { t } = useTranslation();
  const panelId = useId();
  const [isOpen, setIsOpen] = useState(false);
  const container = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const name = fullName(user);

  useEffect(() => {
    if (!isOpen) return;
    function closeOutside({ target }: Event): void {
      if (target instanceof Node && !container.current?.contains(target)) setIsOpen(false);
    }
    function closeOnEscape(event: KeyboardEvent): void {
      if (event.key !== "Escape") return;
      setIsOpen(false);
      button.current?.focus();
    }
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("focusin", closeOutside);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("focusin", closeOutside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [isOpen]);

  return (
    <div ref={container} className="relative shrink-0">
      <button
        ref={button}
        type="button"
        aria-label={t("nav.account", { name })}
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={() => setIsOpen(!isOpen)}
        className="flex min-h-touch items-center gap-2 rounded-full bg-soft p-0.5 transition-colors hover:bg-divider sm:pr-4"
      >
        <Avatar firstName={user.firstName} lastName={user.lastName} isSelf />
        <span className="hidden max-w-48 truncate font-semibold sm:block">{name}</span>
      </button>
      {/* Ostaje u DOM-u i zatvoren, da se odjava koja traje ne prekine i ne pošalje ponovo. */}
      <div
        id={panelId}
        hidden={!isOpen}
        className="absolute top-full right-0 mt-2 w-72 max-w-[calc(100vw-2rem)] rounded-panel border border-divider bg-card p-4 shadow-raised"
      >
        <p className="font-semibold wrap-anywhere">{name}</p>
        <p className="mb-4 wrap-anywhere text-muted">{user.email}</p>
        <SignOutButton />
      </div>
    </div>
  );
}

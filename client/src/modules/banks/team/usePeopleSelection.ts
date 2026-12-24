import { useState } from "react";
import type { BankPerson } from "@shared/api/bankContract";

/** Označene osobe; ostaju označene i kad se promijeni stranica ili filter, a važe za jednu godinu. */
export function usePeopleSelection(shown: readonly BankPerson[]) {
  const [selected, setSelected] = useState<ReadonlyMap<number, BankPerson>>(new Map());

  function setMany(people: readonly BankPerson[], isOn: boolean): void {
    setSelected((current) => {
      const next = new Map(current);
      for (const person of people) {
        if (isOn) next.set(person.id, person);
        else next.delete(person.id);
      }
      return next;
    });
  }

  return {
    /** Osobe s otvorene stranice imaju svježe banke. */
    people: [...selected.values()].map((person) => shown.find(({ id }) => id === person.id) ?? person),
    isSelected: (id: number) => selected.has(id),
    setMany,
    /** Poslije izmjene u panelu označena osoba dobija nove banke, a bez ijedne više nije na listi ni označena. */
    update: (person: BankPerson) => {
      if (selected.has(person.id)) setMany([person], person.assignments.length > 0);
    },
    clear: () => setSelected(new Map()),
  };
}

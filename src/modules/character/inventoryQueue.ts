import type { CharacterSheet } from "@/modules/character/characterSheet";

export type Settled<T> = { outcome: T; last: boolean };

export type InventoryQueue = {
  enqueue: <T>(request: () => Promise<T>) => Promise<Settled<T> | null>;
  discardWaiting: () => void;
  remember: (character: CharacterSheet) => void;
  confirm: (character: CharacterSheet) => void;
  confirmed: () => CharacterSheet | null;
};

export function createInventoryQueue(): InventoryQueue {
  let tail: Promise<unknown> = Promise.resolve();
  let waiting = 0;
  let generation = 0;
  let confirmed: CharacterSheet | null = null;

  return {
    enqueue<T>(request: () => Promise<T>) {
      const ticket = generation;
      waiting += 1;
      const run = tail
        .then(async (): Promise<Settled<T> | null> => {
          if (ticket !== generation) return null;
          const outcome = await request();
          return { outcome, last: waiting === 1 };
        })
        .finally(() => {
          waiting -= 1;
        });
      tail = run.catch(() => undefined);
      return run;
    },
    discardWaiting() {
      generation += 1;
    },
    remember(character) {
      if (waiting === 0) confirmed = character;
    },
    confirm(character) {
      confirmed = character;
    },
    confirmed: () => confirmed,
  };
}

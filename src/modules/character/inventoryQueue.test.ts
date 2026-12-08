import { describe, expect, it } from "vitest";
import { createInventoryQueue } from "@/modules/character/inventoryQueue";

function deferred<T>() {
  let resolve: (value: T) => void = () => undefined;
  const promise = new Promise<T>((done) => {
    resolve = done;
  });
  return { promise, resolve };
}

describe("inventory queue", () => {
  it("sends requests one after another and marks only the last one", async () => {
    const queue = createInventoryQueue();
    const calls: string[] = [];
    const first = deferred<string>();

    const one = queue.enqueue(() => {
      calls.push("one");
      return first.promise;
    });
    const two = queue.enqueue(async () => {
      calls.push("two");
      return "second";
    });
    await Promise.resolve();
    expect(calls).toEqual(["one"]);

    first.resolve("first");
    expect(await one).toEqual({ outcome: "first", last: false });
    expect(await two).toEqual({ outcome: "second", last: true });
    expect(calls).toEqual(["one", "two"]);
  });

  it("skips requests still waiting when told to discard them", async () => {
    const queue = createInventoryQueue();
    const first = deferred<string>();
    const sent: string[] = [];

    const one = queue.enqueue(() => {
      sent.push("one");
      return first.promise;
    });
    const two = queue.enqueue(async () => {
      sent.push("two");
      return "second";
    });
    await Promise.resolve();
    queue.discardWaiting();
    first.resolve("first");

    expect(await one).toEqual({ outcome: "first", last: false });
    expect(await two).toBeNull();
    expect(sent).toEqual(["one"]);
  });
});

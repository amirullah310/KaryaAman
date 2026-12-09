import { describe, expect, it } from "vitest";
import { EVENT_LABEL, EVENT_TYPES, eventLabel } from "./event-labels";

describe("event labels", () => {
  it("setiap tipe event punya label", () => {
    for (const t of EVENT_TYPES) expect(EVENT_LABEL[t]).toBeTruthy();
  });

  it("tipe tak dikenal dikembalikan apa adanya", () => {
    expect(eventLabel("contract_sent")).toBe("Kontrak dikirim ke klien");
    expect(eventLabel("tipe_baru")).toBe("tipe_baru");
  });
});

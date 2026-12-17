import { describe, expect, it } from "vitest";
import { formatMods } from "../../src/utils/formatMods";

describe("formatMods", () => {
    it("leaves out stored mods that are not valid instead of throwing", () => {
        expect(formatMods([{ acronym: "HD" }, { acronym: "NOTAMOD" }])).toBe("HD");
    });
});

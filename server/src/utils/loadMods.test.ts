import { describe, expect, it } from "vitest";
import { loadMods } from "./loadMods";

const acronyms = (mods: Parameters<typeof loadMods>[0]) =>
    [...loadMods(mods).values()].map((mod) => mod.acronym);

describe("loadMods", () => {
    it("loads serialized mods, given as a list or as JSON", () => {
        expect(acronyms([{ acronym: "HD" }])).toEqual(["HD"]);
        expect(acronyms('[{"acronym":"HD"}]')).toEqual(["HD"]);
    });

    it("leaves out the mods that are not valid and keeps the rest", () => {
        expect(
            acronyms([
                { acronym: "HD" },
                { acronym: "NOTAMOD" },
                { acronym: "HR", settings: { unknown: 1 } },
            ]),
        ).toEqual(["HD"]);
    });
});

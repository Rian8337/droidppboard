import { ModMap, ModUtil, SerializedMod } from "@rian8337/osu-base";

/**
 * Loads stored or submitted mods, leaving out the ones that are not valid.
 *
 * Scores set with older versions of the game can hold such mods, and they should not make the whole
 * score or list unreadable.
 *
 * @param mods The serialized mods, or their JSON.
 * @returns The mods.
 * @throws {SyntaxError} If `mods` is a string that is not valid JSON.
 */
export function loadMods(mods: readonly SerializedMod[] | string): ModMap {
    const raw: unknown = typeof mods === "string" ? JSON.parse(mods) : mods;

    return ModUtil.deserializeMods(ModUtil.sanitizeMods(raw).mods);
}

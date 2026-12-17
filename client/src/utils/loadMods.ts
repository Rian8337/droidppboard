import { ModUtil, type ModMap, type SerializedMod } from "@rian8337/osu-base";

/**
 * Loads mods from the server, leaving out the ones that are not valid.
 *
 * Scores set with older versions of the game can hold such mods, and they should not break the page
 * that shows them.
 *
 * @param mods The serialized mods.
 * @returns The mods.
 */
export function loadMods(mods: readonly SerializedMod[]): ModMap {
    return ModUtil.deserializeMods(ModUtil.sanitizeMods(mods).mods);
}

import {
    Mod,
    ModType,
    ModUtil,
    type IModApplicableToDroid,
    type SerializedMod,
} from "@rian8337/osu-base";

/** A mod that osu!droid has, which is what puts it in a category of the game's mod menu. */
export type DroidMod = Mod & IModApplicableToDroid;

/**
 * The headings of the mod picker's sections, named as in the game client's mod menu.
 */
export const MOD_CATEGORY_LABELS: Readonly<Record<ModType, string>> = {
    [ModType.DifficultyReduction]: "Difficulty Reduction",
    [ModType.DifficultyIncrease]: "Difficulty Increase",
    [ModType.Automation]: "Automation",
    [ModType.Conversion]: "Conversion",
    [ModType.Fun]: "Fun",
    [ModType.System]: "System",
};

/**
 * The full catalog of selectable acronyms. Mods of one category are ordered exactly as the game
 * client declares them (`Mods.kt`'s `allModsInstances`, filtered to this app's selectable set); the
 * category itself comes from the mod. An acronym not listed here is never offered. Every listed
 * acronym has an icon in `public/icons/mods` except those in {@link ACRONYMS_WITHOUT_ICON}.
 *
 * Autoplay ("AT") is deliberately not listed: it is not a mod to filter scores by. Unranked mods
 * stay listed so that the order keeps matching the game client's, but {@link getSelectableDroidMods}
 * leaves them out.
 */
const SELECTABLE_ACRONYMS: readonly string[] = [
    "EZ",
    "HT",
    "NF",
    "RE",
    "DT",
    "FL",
    "HR",
    "HD",
    "NC",
    "PF",
    "PR",
    "SD",
    "TC",
    "AP",
    "RX",
    "CS",
    "DA",
    "MR",
    "RD",
    "V2",
    "AD",
    "FR",
    "MU",
    "SY",
    "WD",
    "WU",
    "RV6",
];

/**
 * The listed acronyms with no icon in `public/icons/mods`. The game client has none for these
 * either; it draws the acronym instead (`ModIcon.kt`), and so does the mod picker.
 */
const ACRONYMS_WITHOUT_ICON: ReadonlySet<string> = new Set(["RV6"]);

/**
 * The unranked acronyms that are offered anyway. Replay V6 isn't user-playable, but it marks
 * online scores set on replay version 6 or older, which are worth filtering by.
 */
const UNRANKED_ACRONYMS_OFFERED: ReadonlySet<string> = new Set(["RV6"]);

/**
 * Whether the mod with the given acronym has an icon in `public/icons/mods`.
 */
export function hasModIcon(acronym: string): boolean {
    return !ACRONYMS_WITHOUT_ICON.has(acronym);
}

/**
 * Every mod selectable in the mod picker: applicable to osu!droid
 * (`Mod.isApplicableToDroid()`), ranked there at its default settings (`Mod.droidRanked`) unless it
 * is in {@link UNRANKED_ACRONYMS_OFFERED}, and listed in {@link SELECTABLE_ACRONYMS}. Ordered in
 * category blocks matching the game client's own mod menu, in its declaration order within each,
 * rather than alphabetically. Returns fresh instances every call, each at that mod's default
 * settings - callers own their own copy to mutate freely.
 */
export function getSelectableDroidMods(): DroidMod[] {
    const instancesByAcronym = new Map<string, DroidMod>();

    for (const ModClass of ModUtil.allMods.values()) {
        const instance = new (ModClass as new () => Mod)();

        if (!instance.isApplicableToDroid()) {
            continue;
        }

        if (!instance.droidRanked && !UNRANKED_ACRONYMS_OFFERED.has(instance.acronym)) {
            continue;
        }

        instancesByAcronym.set(instance.acronym, instance);
    }

    const listed = SELECTABLE_ACRONYMS.flatMap((acronym) => instancesByAcronym.get(acronym) ?? []);

    return groupModsByCategory(listed).flatMap((group) => group.mods);
}

/**
 * One category section of the mod picker's panel.
 */
export interface ModCategoryGroup {
    readonly category: ModType;
    readonly mods: readonly DroidMod[];
}

/**
 * Groups mods into category sections for display, in the order of the game client's mod menu and
 * preserving each mod's given order within its category. A category with no mods in `mods` is
 * omitted entirely rather than rendered empty.
 */
export function groupModsByCategory(mods: readonly DroidMod[]): ModCategoryGroup[] {
    return Object.values(ModType)
        .map((category) => ({ category, mods: mods.filter((mod) => mod.droidType === category) }))
        .filter((group) => group.mods.length > 0);
}

/**
 * Adds `toSelect` to `currentlySelected`, first removing every already-selected mod that's
 * incompatible with it (checked via `Mod.isCompatibleWith`, never `Mod.incompatibleMods`
 * directly - the latter only reflects one mod's own static declarations, not the full,
 * potentially-dynamic compatibility check).
 *
 * @param currentlySelected The mods currently selected.
 * @param toSelect The mod being added.
 * @returns The new selection.
 */
export function selectMod(currentlySelected: readonly Mod[], toSelect: Mod): Mod[] {
    const compatible = currentlySelected.filter((mod) => mod.isCompatibleWith(toSelect));

    return [...compatible, toSelect];
}

/**
 * Removes the mod with the given acronym from `currentlySelected`. A no-op (returns an
 * equivalent array) if no mod has that acronym.
 *
 * @param currentlySelected The mods currently selected.
 * @param acronym The acronym of the mod to remove.
 * @returns The new selection.
 */
export function deselectMod(currentlySelected: readonly Mod[], acronym: string): Mod[] {
    return currentlySelected.filter((mod) => mod.acronym !== acronym);
}

/**
 * The acronyms of `mods`, in order. Mod settings (a Custom Speed rate, Difficulty Adjust values)
 * are dropped: the score filters match on the mods alone.
 */
export function getSelectedAcronyms(mods: readonly SerializedMod[]): string[] {
    return mods.map((mod) => mod.acronym);
}

// ============================================
// KIDS — the children's names, typed once by a grown-up on this device
// ============================================
//
// The names are never in the code. A grown-up types them in the 🔒 Grown-ups
// panel (hold the 🔒 button for 3 seconds); they are kept in localStorage on
// this device only, under one key (JSON array of strings):
//
//   llKidNames   ["Ana", "Bea"]
//
// With no names set, the games simply leave the name out:
// "Count the ducks, {kids}!" becomes "Count the ducks!".

/**
 * @type {{
 *   names: () => string[],
 *   setNames: (list: string[]) => void,
 *   together: () => string,
 *   fill: (s: string) => string
 * }}
 */
const Kids = (() => {
    const KEY = 'llKidNames';
    const MAX_NAMES = 4;
    const MAX_LEN = 24;

    function clean(list) {
        if (!Array.isArray(list)) return [];
        return list
            .map(s => String(s).trim().slice(0, MAX_LEN))
            .filter(Boolean)
            .slice(0, MAX_NAMES);
    }

    /** The names in the order they were typed (may be empty). */
    function names() {
        try { return clean(JSON.parse(localStorage.getItem(KEY))); } catch (e) { return []; }
    }

    function setNames(list) {
        try { localStorage.setItem(KEY, JSON.stringify(clean(list))); } catch (e) { /* private mode */ }
    }

    /** "Ana", "Ana and Bea", "Ana, Bea and Cris" (PT: "e"), or "" with no names. */
    function together() {
        const n = names();
        if (n.length < 2) return n[0] || '';
        const and = (typeof lang !== 'undefined' && lang === 'pt') ? ' e ' : ' and ';
        return n.slice(0, -1).join(', ') + and + n[n.length - 1];
    }

    /**
     * Puts the names into `{kids}`. With no names, `{kids}` and the comma or
     * space before it are dropped, so the sentence still reads well.
     */
    function fill(s) {
        const who = together();
        return String(s).replace(/,?\s*\{kids\}/g, m => who ? m.replace('{kids}', who) : '');
    }

    return { names, setNames, together, fill };
})();

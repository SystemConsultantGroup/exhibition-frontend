import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import ts from "typescript";

// Compile the pure TypeScript helper without adding a runtime test dependency.
const source = await readFile(
    new URL("../src/lib/exhibitionSettings.ts", import.meta.url),
    "utf8",
);
const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.ESNext },
});
const {
    getExhibitionSettings,
    getLatestEventPeriodId,
    resolveEventPeriodId,
} = await import(`data:text/javascript;base64,${Buffer.from(outputText).toString("base64")}`);

// Creation order deliberately differs from the names and event dates.
const periods = [
    { id: "latest-created", name: "2024", startTime: "2024-01-01" },
    { id: "older-created", name: "2026", startTime: "2026-01-01" },
];

test("missing and null settings preserve the documented defaults", () => {
    for (const exhibition of [undefined, null, {}, {
        showAwards: null,
        defaultToLatestEventPeriod: null,
    }]) {
        assert.deepEqual(getExhibitionSettings(exhibition), {
            showAwards: true,
            defaultToLatestEventPeriod: false,
        });
    }
});

for (const showAwards of [false, true]) {
    for (const defaultToLatestEventPeriod of [false, true]) {
        test(`settings stay independent: awards=${showAwards}, latest=${defaultToLatestEventPeriod}`, () => {
            assert.deepEqual(getExhibitionSettings({
                showAwards,
                defaultToLatestEventPeriod,
            }), { showAwards, defaultToLatestEventPeriod });
        });
    }
}

test("latest period uses the API's first entry without reordering", () => {
    const snapshot = structuredClone(periods);
    assert.equal(getLatestEventPeriodId(periods), "latest-created");
    assert.deepEqual(periods, snapshot);
});

test("an empty period list has no latest period", () => {
    assert.equal(getLatestEventPeriodId([]), undefined);
});

for (const latestEnabled of [false, true]) {
    test(`explicit period overrides the default (latest=${latestEnabled})`, () => {
        assert.equal(
            resolveEventPeriodId("older-created", latestEnabled, periods),
            "older-created",
        );
    });

    test(`explicit ALL stays unfiltered (latest=${latestEnabled})`, () => {
        assert.equal(resolveEventPeriodId("ALL", latestEnabled, periods), undefined);
    });

    test(`no period available remains safe (latest=${latestEnabled})`, () => {
        assert.equal(resolveEventPeriodId(null, latestEnabled, []), undefined);
        assert.equal(resolveEventPeriodId("ALL", latestEnabled, []), undefined);
    });
}

test("initial entry selects the first period only when enabled", () => {
    for (const initialValue of [null, ""]) {
        assert.equal(resolveEventPeriodId(initialValue, true, periods), "latest-created");
        assert.equal(resolveEventPeriodId(initialValue, false, periods), undefined);
    }
});

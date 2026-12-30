import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import ts from "typescript";

const source = await readFile(
    new URL("../src/lib/auth/handoff.ts", import.meta.url),
    "utf8",
);
const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.ESNext },
});
const { resolveHandoffTarget, resolveSameOriginRedirectPath } = await import(
    `data:text/javascript;base64,${Buffer.from(outputText).toString("base64")}`
);

const ORIGIN = "https://exhibition.scg.sh";

test("same-origin relative and absolute URLs resolve to safe relative paths", () => {
    assert.deepEqual(resolveHandoffTarget("/all?page=2#top", ORIGIN), {
        kind: "same-origin",
        path: "/all?page=2#top",
    });
    assert.deepEqual(
        resolveHandoffTarget("https://exhibition.scg.sh/best?tab=1", ORIGIN),
        {
            kind: "same-origin",
            path: "/best?tab=1",
        },
    );
});

test("cross-origin HTTPS targets return cross-origin for backend allowlist verification", () => {
    const resolved = resolveHandoffTarget(
        "https://custom.skku.edu/all?period=1",
        ORIGIN,
    );
    assert.equal(resolved.kind, "cross-origin");
    assert.equal(resolved.targetUrl.origin, "https://custom.skku.edu");
    assert.equal(resolved.targetUrl.hostname, "custom.skku.edu");
    assert.equal(resolved.path, "/all?period=1");
});

test("protocol-relative external URLs are treated as cross-origin, not same-origin", () => {
    const resolved = resolveHandoffTarget("//evil.example.com/steal", ORIGIN);
    assert.equal(resolved.kind, "cross-origin");
    assert.equal(resolved.targetUrl.hostname, "evil.example.com");
});

test("dangerous protocols, credentials, and insecure cross-origin HTTP are rejected", () => {
    for (const bad of [
        "javascript:alert(1)",
        "data:text/html,<script>alert(1)</script>",
        "https://user:pass@custom.skku.edu/",
        "http://evil.example.com/path",
    ]) {
        assert.deepEqual(resolveHandoffTarget(bad, ORIGIN), {
            kind: "invalid",
        });
    }
});

test("token receiver only allows same-origin redirect paths", () => {
    assert.equal(
        resolveSameOriginRedirectPath("/items/123?tab=info", "https://custom.skku.edu"),
        "/items/123?tab=info",
    );
    assert.equal(
        resolveSameOriginRedirectPath(
            "https://custom.skku.edu/all",
            "https://custom.skku.edu",
        ),
        "/all",
    );
    assert.equal(
        resolveSameOriginRedirectPath(
            "https://evil.example.com/phish",
            "https://custom.skku.edu",
        ),
        "/",
    );
    assert.equal(
        resolveSameOriginRedirectPath(
            "javascript:alert(1)",
            "https://custom.skku.edu",
        ),
        "/",
    );
});

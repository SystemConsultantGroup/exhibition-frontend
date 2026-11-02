import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ts from "typescript";

const require = createRequire(import.meta.url);
const source = await readFile(
	new URL("../src/app/(main)/page.tsx", import.meta.url),
	"utf8",
);
const { outputText } = ts.transpileModule(source, {
	compilerOptions: {
		module: ts.ModuleKind.CommonJS,
		jsx: ts.JsxEmit.ReactJSX,
		esModuleInterop: true,
	},
});
const settingsSource = await readFile(
	new URL("../src/lib/exhibitionSettings.ts", import.meta.url),
	"utf8",
);
const settings = await import(
	`data:text/javascript;base64,${Buffer.from(
		ts.transpileModule(settingsSource, {
			compilerOptions: { module: ts.ModuleKind.ESNext },
		}).outputText,
	).toString("base64")}`
);
const styles = Object.fromEntries(
	[
		"bannerSection",
		"bannerImageWrapper",
		"bannerImage",
		"bottomSection",
		"videoArea",
		"sectionTitle",
		"videoPlayer",
		"noticeArea",
		"noticeHeader",
		"moreLink",
		"noticeList",
		"videoPlaceholder",
	].map((name) => [name, name]),
);
const notices = Array.from({ length: 6 }, (_, i) => ({
	id: `notice-${i}`,
	title: `공지 ${i}`,
}));
const items = [{ id: "work-1" }];

// Exercise the real async page and React markup, mocking only API/component boundaries.
async function renderPage(introVideoMediaId, bannerEnabled = true) {
	const mediaIds = [];
	const modules = {
		"react/jsx-runtime": require("react/jsx-runtime"),
		"@/styles/item/Exhibition/index.module.css": styles,
		"@/lib/exhibitionSettings": settings,
		"@/lib/api": {
			getExhibitions: async () => ({
				items: [
					{
						id: "exhibition",
						name: "전시",
						introVideoMediaId,
						bannerEnabled,
						bannerMediaId: "banner-1",
					},
				],
			}),
			getItems: async () => ({ items }),
			getBoards: async () => ({ items: notices }),
			getCategories: async () => ({ items: [] }),
			getEventPeriods: async () => ({ items: [] }),
			getMediaUrl: (id) => {
				mediaIds.push(id);
				return `/media/${id}`;
			},
		},
		"next/navigation": { notFound: () => assert.fail("unexpected notFound") },
		"next/link": ({ children, ...props }) =>
			createElement("a", props, children),
		"next/image": ({ priority, quality, ...props }) => {
			assert.equal(priority, true);
			assert.equal(quality, 80);
			return createElement("img", props);
		},
		"@/components/item/RecentWorks": (props) => {
			assert.deepEqual(props.items, items);
			return createElement("section", { id: "recent-works" }, "작품");
		},
	};
	const exports = {};
	new Function("require", "exports", outputText)((name) => {
		assert.ok(Object.hasOwn(modules, name), `unexpected import: ${name}`);
		return modules[name];
	}, exports);
	const html = renderToStaticMarkup(
		await exports.default({ searchParams: Promise.resolve({}) }),
	);
	return { html, mediaIds };
}

for (const videoId of [undefined, null, ""]) {
	for (const bannerEnabled of [true, false]) {
		test(`no video (${String(videoId)}), banner=${bannerEnabled}: remove the entire video area`, async () => {
			const { html, mediaIds } = await renderPage(videoId, bannerEnabled);
			assert.doesNotMatch(
				html,
				/축하 영상|영상이 없습니다|videoArea|videoPlaceholder|<video|<source/,
			);
			assert.match(html, /class="noticeArea"/);
			assert.match(html, /href="\/notice"/);
			assert.match(html, /href="\/notice\/notice-0"/);
			assert.match(html, /공지 4/);
			assert.doesNotMatch(html, /공지 5/);
			assert.ok(
				html.indexOf('class="noticeArea"') < html.indexOf('id="recent-works"'),
			);
			assert.equal(html.includes('class="bannerSection"'), bannerEnabled);
			if (bannerEnabled) {
				assert.ok(
					html.indexOf('class="bannerSection"') <
						html.indexOf('class="noticeArea"'),
				);
			}
			assert.deepEqual(mediaIds, bannerEnabled ? ["banner-1"] : []);
		});
	}
}

test("a registered video retains its title, controls, source and existing section order", async () => {
	const { html, mediaIds } = await renderPage("video-1");
	assert.match(html, /축하 영상/);
	assert.match(html, /<video controls="" class="videoPlayer">/);
	assert.match(html, /<source src="\/media\/video-1"\/>/);
	assert.doesNotMatch(html, /영상이 없습니다|videoPlaceholder/);
	const positions = [
		'class="bannerSection"',
		'class="videoArea"',
		'class="noticeArea"',
		'id="recent-works"',
	].map((marker) => html.indexOf(marker));
	assert.ok(positions.every((position) => position >= 0));
	assert.deepEqual(
		positions,
		[...positions].sort((a, b) => a - b),
	);
	assert.deepEqual(mediaIds, ["banner-1", "video-1"]);
});

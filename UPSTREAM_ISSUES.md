# Upstream issues

Track reproducible dependency problems here without opening external issues. Canary tests in
`packages/core/src/__tests__/upstream/` pass while the problem is present. If one fails after an
upgrade, first check whether the dependency fixed the problem. Verify the new behavior, follow
the **When fixed** instructions, then remove the canary and its entry. Keep the product regression
tests.

Use the [entry template](#entry-template) for new issues. Include a canary when the symptom is
deterministic.

## SplitterPanel keeps its initial size

- **Package** — `reka-ui@2.10.1`
- **Symptom** — Removing the middle panel of a 20/30/50 split and requesting 20/80 produces
  28.6/71.4 and an invalid layout total warning.
- **Cause** — The group registers each panel's initial data and misses later `defaultSize` changes.
- **Workaround** — Document the redistribution and capture the warning in the removal test.
- **Canary** — `reka-splitter-stale-default-size.spec.browser.ts`
- **When fixed** — Check resizing after removal, revise the dynamic panel guidance in
  `apps/docs/components/splitter.md` and remove the warning spy from `SSplitter.spec.browser.ts`.

## Virtual combobox resets the highlight

- **Package** — `reka-ui@2.10.1`
- **Symptom** — Pressing ArrowDown in the same frame as a search briefly selects the second
  match, then the highlight returns to the first.
- **Cause** — The combobox simulates PageUp to highlight the first match. ListboxVirtualizer
  schedules another highlight on the next animation frame.
- **Workaround** — Allow one frame between typing and ArrowDown in the row geometry test.
- **Canary** — `reka-combobox-virtual-highlight.spec.browser.ts`
- **When fixed** — Remove the frame wait from `SSelect.spec.browser.ts` and verify keyboard selection.

## Browser tests warn about decodeEntities

- **Package** — `@testing-library/vue@8.1.0` with `vitest@4.1.10`
- **Symptom** — Compiling a string template in Chromium emits a Vue compiler warning about
  ignoring the decodeEntities option.
- **Cause** — Prebundling the CommonJS Vue import brings the Node compiler core into the
  browser alongside the browser DOM compiler.
- **Workaround** — Filter the specific warning in `packages/core/vitest.setup.browser.ts`.
- **Canary** — `vitest-compiler-decode-entities.spec.browser.ts`
- **When fixed** — Remove the warning filter and check the browser test output.

## Lists that track a scaling field trigger ResizeObserver loops

- **Package** — `@floating-ui/dom@1.7.6` via `reka-ui@2.10.1`
- **Symptom** — Opening a list inside an entering dialog can send a ResizeObserver loop error
  to the application's window error handler.
- **Cause** — A trigger resize can change the floating list width during observer delivery.
- **Workaround** — Use frame-based position updates for both SSelect branches and SAutocomplete.
- **Canary** — No isolated canary. Timing varies by frame. The browser suite fails on any
  observer loop, including in `layering.spec.browser.ts`.
- **When fixed** — Try the default positioning strategy in all three places. Check animated
  dialogs, drawers and virtual rows during resizing. Keep the suite-wide error check.

## Entry template

```md
## Short description of the issue

- **Package** — `package-name@version`
- **Symptom** — What happens and how to reproduce it.
- **Cause** — Why the dependency behaves this way.
- **Workaround** — How the library or tests handle the issue.
- **Canary** — `test-name.spec.browser.ts` or the reason a reliable test is impractical.
- **When fixed** — What to verify, remove or update after upgrading.
```

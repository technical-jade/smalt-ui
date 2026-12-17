import { afterEach, expect } from 'vitest'
import { cleanup } from '@testing-library/vue'
import '@testing-library/jest-dom/vitest'
import * as axeMatchers from 'vitest-axe/matchers'
import type { AxeMatchers } from 'vitest-axe'

/**
 * The full library styles are needed: browser tests check what happy-dom lacks, such as focus
 * rings, clip-path, transform and real geometry.
 */
import './src/styles/index.scss'

expect.extend(axeMatchers)

/**
 * Vitest logs observer loops without failing the test. Browsers report them
 * to window.onerror, so they also reach application error monitoring.
 */
const resizeObserverLoops: string[] = []
window.addEventListener('error', (event) => {
  if (String(event.message).includes('ResizeObserver loop')) resizeObserverLoops.push(event.message)
})

/**
 * See UPSTREAM_ISSUES.md for the Vue compiler warning in browser tests.
 * The upstream canary checks whether this filter is still needed.
 */
const KNOWN_WARNING = '[@vue/compiler-core] decodeEntities option is passed'
const consoleWarn = console.warn
console.warn = (...args: unknown[]) => {
  if (!String(args[0]).startsWith(KNOWN_WARNING)) consoleWarn(...args)
}

afterEach(() => {
  cleanup()
  const loops = resizeObserverLoops.splice(0)
  if (loops.length) throw new Error(`ResizeObserver loop during test: ${loops.length}`)
})

/**
 * There are intentionally no ResizeObserver or pointer capture polyfills here: a real browser has
 * the real ones, which is exactly why the browser project catches what happy-dom misses.
 */

/* eslint-disable @typescript-eslint/no-empty-object-type, @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-vars */
declare module 'vitest' {
  interface Assertion<T = any> extends AxeMatchers {}
}

import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { chromium, webkit, firefox } from 'playwright'
import { serve } from '../scripts/serve.mjs'
import { testFields } from './fields.mjs'
import { testOverlays } from './overlays.mjs'
import { testBloom } from './bloom.mjs'
import { testInteraction } from './interaction.mjs'
import { testSite } from './site.mjs'
import { testConsumer } from './consumer.mjs'
import { testTouch } from './touch.mjs'

import { testReactions } from './reactions.mjs'
import { testIconImport, testIconGallery, testIconTouch, testIconGeometry } from './icon-usage.mjs'
import { testIconMotion } from './icon-motion.mjs'
import { testIconInternals } from './icon-internals.mjs'
import { testSymbols } from './symbols.mjs'
import { testPlatformCode, testStandaloneExamples } from './platforms.mjs'
import { testCorners, testCornerPress } from './corners.mjs'
import { testDates } from './dates.mjs'
import { testPalette, testFirstPaint, testThemes, testThemeTouch } from './themes.mjs'
import { testFocus, testFocusTouch } from './focus.mjs'
import { testSnippets } from './snippets.mjs'
import { testCatalogPerformance } from './catalog-performance.mjs'
import { testGallery } from './gallery.mjs'
import { testDistribution } from './distribution.mjs'
import { testLoading } from './loading.mjs'
import { testAppbar } from './appbar.mjs'
import { testCanvas } from './canvas.mjs'
import { testReading } from './reading.mjs'
import { testContents } from './contents.mjs'
import { testResearch } from './research.mjs'
import { testLongContent } from './long-content.mjs'
import { testDownloads } from './downloads.mjs'
import { testI18n } from './i18n.mjs'
import { testStudioBlocks } from './studio-blocks.mjs'
import { testStudio } from './studio.mjs'
import { testBlocks, testBlockDownloads } from './blocks.mjs'
import { testBlockAccount } from './block-account.mjs'
import { testBlockDialogue } from './block-dialogue.mjs'
import { testCheckout } from './checkout.mjs'
import { testScenes } from './scenes.mjs'
import { testPaths } from './paths.mjs'
import { testChoices } from './choices.mjs'
import { testFlyouts } from './flyouts.mjs'
import { testFlows } from './flows.mjs'
import { testForms } from './forms.mjs'
import { testCommerce } from './commerce.mjs'
import { testNumberMotion } from './number-motion.mjs'
import { testSocial } from './social.mjs'
import { testMobile } from './mobile.mjs'
import { testNavigation } from './navigation.mjs'
import { testSidebar } from './sidebar.mjs'
import { testFeedback } from './feedback.mjs'
import { testData } from './data.mjs'
import { testPhysicsLab } from './physics-lab.mjs'
import { testMotionContinuity } from './motion-continuity.mjs'
import { testEffects } from './effects.mjs'
import { testLists } from './lists.mjs'
import { testLight } from './light.mjs'
import { testMedia } from './media.mjs'
import { testPickers } from './pickers.mjs'
const server = await serve({ test: true })
const browsers = { chromium, webkit, firefox }
const jobs = {
  testInteraction,
  testDates,
  testCorners,
  testCornerPress,
  testPalette,
  testFirstPaint,
  testThemes,
  testThemeTouch,
  testFocus,
  testFocusTouch,
  testFields,
  testOverlays,
  testBloom,
  testChoices,
  testFlyouts,
  testForms,
  testFlows,
  testCommerce,
  testSocial,
  testNumberMotion,
  testMobile,
  testNavigation,
  testSidebar,
  testFeedback,
  testData,
  testLists,
  testLight,
  testEffects,
  testPhysicsLab,
  testMotionContinuity,
  testPickers,
  testMedia,
  testGallery,
  testCatalogPerformance,
  testLoading,
  testDistribution,
  testI18n,
  testCheckout,
  testStudio,
  testStudioBlocks,
  testBlocks,
  testBlockDownloads,
  testBlockAccount,
  testBlockDialogue,
  testScenes,
  testDownloads,
  testPaths,
  testSite,
  testContents,
  testResearch,
  testLongContent,
  testAppbar,
  testReading,
  testCanvas,
  testTouch,
  testConsumer,
  testReactions,
  testSymbols,
  testIconMotion,
  testIconInternals,
  testIconImport,
  testIconGallery,
  testIconGeometry,
  testIconTouch,
  testSnippets,
  testPlatformCode,
  testStandaloneExamples
}
let failures = 0
try {
  for (const name of (process.env.GROW_BROWSERS || 'chromium').split(',')) {
    const engine = browsers[name]
    assert.ok(engine, 'Unsupported browser ' + name)
    const channel =
      name === 'chromium'
        ? process.env.GROW_BROWSER_CHANNEL || (!existsSync(engine.executablePath()) ? 'chrome' : undefined)
        : undefined
    const browser = await engine.launch({ channel })
    console.log(name, browser.version())
    try {
      for (const [title, run] of Object.entries(jobs)) {
        if (process.env.GROW_TEST && !title.toLowerCase().includes(process.env.GROW_TEST)) continue
        const page = await browser.newPage(
          run === testTouch ||
            run === testIconTouch ||
            run === testFocusTouch ||
            run === testThemeTouch ||
            run === testFirstPaint
            ? { hasTouch: true, viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }
            : { viewport: { width: 1240, height: 870 } }
        )
        const errors = []
        page.on('pageerror', (e) => errors.push(e.message))
        page.on('response', (r) => {
          if (r.status() >= 400) errors.push(r.status() + ' ' + r.url())
        })
        page.setDefaultTimeout(8500)
        try {
          await run(page, server.url + 'grow-ui/')
          assert.deepEqual(errors, [])
          console.log(' ✓', title)
        } catch (e) {
          failures++
          console.error(' ✗', title, e, errors)
        } finally {
          await page.close()
        }
      }
    } finally {
      await browser.close()
    }
  }
} finally {
  server.close()
}
if (failures) process.exitCode = 1

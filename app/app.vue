<script setup lang="ts">
import { ArrowUpRight, CodeXml, Plus } from '@lucide/vue'
import { Dialog, DialogBackdrop, DialogContent, DialogTrigger } from '@ui-sdk/vue/dialog'
</script>

<template>
  <div class="shell">
    <a class="skip" href="#sites">Skip to sites</a>
    <header>
      <NuxtLink class="brand" to="/" aria-label="vitehub.fyi home">
        <img src="/favicon.svg" width="28" height="28" alt="">
        vitehub.fyi
      </NuxtLink>
      <a class="template" href="https://github.com/vite-hub/tidepool/generate">
        <CodeXml :size="17" /> Use template
      </a>
      <Dialog>
        <DialogTrigger data-variant="solid"><Plus :size="16" /> Add site</DialogTrigger>
        <DialogBackdrop />
        <DialogContent><SubmitForm /></DialogContent>
      </Dialog>
    </header>
    <main>
      <div class="masthead">
        <h1>Built with ViteHub</h1>
        <p>A gallery of sites from the ViteHub community.</p>
        <svg viewBox="0 0 312 112" fill="none" aria-hidden="true">
          <defs>
            <pattern id="screen" width="4" height="4" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="1.7" fill="currentColor" />
            </pattern>
          </defs>
          <path d="M126 68a66 66 0 0 1 132 0z" fill="url(#screen)" />
          <path
            v-for="line in 7"
            :key="line"
            :transform="`translate(0 ${line * 6})`"
            d="M0 64Q26 64 58 51T126 50T190 59T245 52T312 65"
            :stroke-width="7 - line * 0.75"
            stroke="currentColor"
          />
        </svg>
      </div>
      <NuxtPage />
    </main>
    <footer>
      <span>Share your site on Bluesky with <strong>#BuiltWithViteHub</strong></span>
      <a href="https://vitehub.dev">ViteHub <ArrowUpRight :size="16" /></a>
    </footer>
  </div>
</template>

<style>
@layer theme, base, kit, comark, components, utilities;
@import '@fontsource-variable/geist/index.css';
@import '@vite-hub/kit/styles/tokens.css';
@import '@vite-hub/kit/styles/default.css' layer(kit);
@import '@vite-hub/ui/styles/core.css';

* { box-sizing: border-box; }
body, h1, h2, p, ul { margin: 0; }
body { line-height: 1.5; -webkit-font-smoothing: antialiased; }
a { color: inherit; text-decoration: none; }
a:hover { color: var(--foreground); }
:focus-visible { outline: 2px solid var(--ring); outline-offset: 3px; }
button, input { min-height: 44px; }
input { font-size: 1rem; }
svg { flex-shrink: 0; }
.shell { width: min(74rem, 92%); margin: auto; min-height: 100svh; display: flex; flex-direction: column; }
.skip { position: absolute; top: .5rem; padding: .5rem; background: var(--background); }
.skip:not(:focus) { clip-path: inset(50%); }
header, footer, header a, footer a { display: flex; align-items: center; gap: .5rem; }
header, footer { font-size: .875rem; gap: 1.5rem; }
header { min-height: 5rem; border-bottom: 1px solid var(--border); }
header a, footer a { min-height: 44px; }
.brand { margin-right: auto; font-size: 1.25rem; letter-spacing: -.05em; font-weight: 670; }
.template, footer { color: var(--ui-text-toned); }
.template:hover, footer a:hover { text-decoration: underline; text-underline-offset: .25em; }
main { flex: 1; }
.masthead { position: relative; padding-block: 3.5rem 2.75rem; }
.masthead h1 { font-size: clamp(2.1rem, 5vw, 3.65rem); line-height: 1.1; letter-spacing: -.062em; font-weight: 620; }
.masthead p { margin-top: .75rem; color: var(--ui-text-toned); text-wrap: pretty; }
.masthead svg { position: absolute; width: min(32%, 20rem); right: 0; bottom: 2.75rem; color: #ef4b1b; }
footer { margin-top: 4rem; border-top: 1px solid var(--border); padding-block: 1rem; justify-content: space-between; }
footer strong { font-weight: 550; color: var(--foreground); }
@media (max-width: 42rem) {
  header { gap: .75rem; min-height: 4.5rem; }
  .template svg, .masthead svg { display: none; }
  .masthead { padding-block: 2.25rem 1.75rem; }
  .brand { font-size: 1.125rem; gap: .375rem; }
  .brand img { width: 23px; height: auto; }
  footer { margin-top: 2rem; font-size: .8125rem; }
}
@media (max-width: 23rem) {
  .template { font-size: 0; gap: 0; width: 44px; justify-content: center; }
  .template svg { display: block; }
}
</style>

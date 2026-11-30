---
version: 1
slug: "page-svelte"
primary_target: "+page.svelte"
related_targets: []
---

# Vitap Mate home (/vitapmate)

Scope: the Vitap Mate landing page. Mode: Persuade.

Audience: VIT-AP students, mostly on phones, deciding whether to install and whether it is safe to sign in; existing users looking for the extension or AI keys. Action: Get it on Google Play. Proof: Play screenshots, open-source repo, the on-device privacy model. Constraints: the app's Indigo M3 Expressive theme and Inter; no invented numbers; unofficial disclaimer; no technical copy (cache, fetch, server).

## Direction contract

THESIS: The page owns one idea, "your VTOP stays on your phone", drawn as a live path from VTOP into a phone, with dashed "asks first" branches out to the extension and AI keys. Refuses the category default of a centred headline over a row of feature cards.

OWN-WORLD: The app's store-screenshot world: a lavender (#c3c0ff) field owning whole regions, dark phone screens (#121414) with the app's own cards (Next tag, countdown, attendance pill), M3 Expressive cookie and blob shapes in #e2dfff, near-black pill buttons, Inter at 800 with tight tracking. Dark sections flip to the app's dark tones with lavender accents.

STORY: A student learns what the app shows (their day, attendance, marks, outings), believes it is safe because the page shows where data goes, and installs; power users see the extension and AI keys and how they are gated.

FIRST VIEWPORT: Phone width: nav (icon, name, Privacy pill), a three-line 52px headline "Your VTOP. On your phone. Only there.", one sentence, a black Get it on Google Play pill, then the stage: a blob, a VTOP node with a solid line into a drawn phone showing Today with a ticking countdown, dashed lines out to Extension and AI keys with an "asks first" chip. Desktop: headline column left, the stage large on the right.

FORM: Structure 5 of 7 ("Stays on your phone", privacy-led data path). seed:233808142d68fe15

Signature interaction: the countdown in the drawn phone ticks live, and the path lines draw in once on load (VTOP to phone solid, then the dashed branches pause at "asks first"). Motion grammar: one orchestrated entrance, exponential ease-out, reduced motion shows the final state.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

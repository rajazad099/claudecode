# THE FITTING ROOM — frame finder quiz

`PS-004 // PROJECT SHADES // "PAPER"`

Five questions, about a minute, and the customer walks out with frames chosen
for their face rather than for the algorithm's convenience. Five taps, one of
them made by looking at frames rather than reading a label.

<img src="../preview/quiz-question.jpg" width="520" alt="Question screen"> <img src="../preview/quiz-mobile.jpg" width="240" alt="Mobile">

**No app, no subscription, no monthly fee.** One section, one stylesheet, one
script. Nothing leaves the browser.

## The look: paper

The first two versions of this quiz were drawn — an SVG face silhouette and a
pair of SVG lenses that morphed as you answered — and the second ran them full
bleed on a black stage under very large type.

Both were wrong, and wrong in the same way: they were arguing with the shop
they were sitting in. projectshades.com is white. The wordmark is black on
white. **And every product photograph in the catalogue is already a cut-out on
white with nothing behind it.** The shop had a visual language; the quiz had
brought its own.

So the quiz now works the way the catalogue already works.

- **Paper white.** Nothing has a fill except cards. Shadow, not background, is
  what lifts a thing off the page.
- **The type is never the hero.** Questions are 19px, centred, with a grey
  sub-line — not 56px and left-aligned. The frames are what you look at. One
  italic serif word per heading is the only typographic flourish in the file.
- **Everything you press is a pill.** Outlined to choose, solid black to
  proceed. The theme's own buttons are square; this design is not, and that is
  the one place it overrides the theme on purpose.
- **The step counter is gone.** A 132px hairline fills green instead.
- **Real frames, everywhere.** A slow reel of in-stock frames idles under the
  opening line, and on wide screens six more drift in the white margins either
  side of the column. All of it is built at runtime from the live product
  index, so the room is furnished with stock that exists this morning.

### Two details that took two passes to get right

Both only showed up against real photography, and neither is cosmetic.

**`cover`, not `contain`.** Every product shot is a *square* photo with the
frame as a thin band across the middle. `object-fit: contain` therefore sized
each one to the square's white padding: the frames came out at a third of their
box and every card had a hole in the middle of it. A 1.9:1 box with `cover`
crops the dead bands off the top and bottom and fills the width with the frame.

**The figure must not be transformed.** The collage tiles each sit at a degree
or two of rotation. Putting that rotation on the `<figure>` made it a stacking
context, which isolated the image's `mix-blend-mode: multiply` from the card
behind it — so every shot's white plate painted as a visible white rectangle on
the card. The tilt lives on the `<img>` now. The card is `#faf8f5` rather than
white for a related reason: a clear or silver frame photographed on white
vanished into a white card, and multiply renders each shot's own white plate as
exactly that tint, so nothing shows a seam.

## The aesthetic, shown rather than named

This question has been through three versions, and the third is the one that
sticks.

**It started as five labelled options** — Maximalist, High Finance, The Archive
— each with a small drawn mark beside it. That tested badly for an obvious
reason: naming your own taste is a hard question. Most people cannot do it, the
ones who can are often wrong about it, and anybody who does not recognise the
word picks whichever label sounds least embarrassing.

**It then became a deck of five unlabelled cards you swiped through.** That
fixed the hard part — you were reacting to a picture, which everyone can do
accurately in half a second — but it put a second kind of interaction into a
quiz that is otherwise five taps, and a swipe is a thing people have to be
taught on a page they have never seen before.

**It is a question again, with the picture kept.** One tap, same as every other
question, but what you tap is an image.

Each option shows a **vibe board** — a single editorial image for that
aesthetic. A mood answers "which of these is you" better than three product
cut-outs do, because the cut-outs say what is in the collection rather than
what it feels like to wear one.

Any aesthetic without a board falls back to a **collage of three frames** that
are genuinely in stock from it, built at runtime from the live product index,
so an option can never show a frame the shop cannot sell, and never shows a
hole. A board that fails to load degrades the same way. Both paths are tested.

The five boards currently live were generated (Higgsfield `gpt_image_2_6`,
21:9) and ingested into Shopify Files, and they are `image_picker` settings —
swap any of them in the theme editor without touching code.

The grid is two columns at every width with the fifth option spanning the row.
Five into two leaves one over, and a lone half-width tile at the bottom looks
like a mistake where a full-width one looks like punctuation.

If the shop is ever too sold out to fill a collage, that option quietly falls
back to being a label — which is what it used to be, so nothing breaks.

## Mobile

The quiz is built at 420px and grows, not the other way round, because that is
where this shop's traffic is.

One thing was badly wrong and is worth recording. The option list carried
`margin-top: auto`, which pinned the choices to the bottom of a 560px column.
On a desktop that read as deliberate. On a phone it opened **a 209-pixel hole
between the question and the first thing you could tap**, and that hole was the
whole of what was wrong with the quiz on mobile. The options now follow the
question at a fixed 20px and the leftover space falls to the bottom of the
screen, where it belongs.

Alongside it: 16px gutters instead of 18, a 30px chrome row instead of 34, the
intro sized to `100svh` so the one screen with nothing under it fills the phone,
and a second breakpoint at 370px for the small Androids still in heavy use here.
Every screen now fits without scrolling at both 390×844 and 360×740.

### The bug underneath all of it

Worth writing down because it was invisible and total. The stylesheet opened
with a button reset:

```css
.psq button { font: inherit; color: inherit; border: 0; background: none; }
```

That scores (0,1,1) — one class plus one element — and **every component rule
below it scores (0,1,0)**. So the reset won, everywhere, regardless of source
order: `background: none` stripped the black off the primary button, `border: 0`
took the outline off every option pill, and `font: inherit` dragged all of their
type down to the page's base size. Every button in the design was being
flattened by its own reset, on every screen, and it read as "the spacing is a
bit off" rather than as a bug.

It is wrapped in `:where()` now, which carries no specificity at all, so it
behaves as the default it was always meant to be.

A related one, same commit: the face and size glyphs are bare geometry — an
`<ellipse>`, a `<rect>`, a `<path>` with no presentation attributes — so without
an explicit `fill: none; stroke: currentColor` they took the SVG default of
solid black and rendered as blobs rather than outlines.

## The reveal, and the ten

**One screen, not two.** The reel used to land on a screen of its own behind a
"See my ten" button, which asked the customer to request the thing they had
just answered five questions for. The reel now spins at the top of the result
itself and the ten arrive underneath it when it stops. There is no click.

The shelf is built into the DOM *before* the spin starts, so its images are
already fetching while the reel turns and the ten land complete rather than
popping in one card at a time. The column widens from reading width to shelf
width as they arrive, transitioned, so it reads as the page making room.

A countdown is a promise that something is being worked out. This shows the
working: the reel spins through real frames, decelerates, and stops with the
match in the middle — every frame in the blur is real, and the one it stops on
is the one about to be sold. Underneath it: a named frame type, five trait words
each in its own hue (the only colour in the design, spent in one place), and a
confidence line that is honest — **"Strong match" only when the answers actually
agreed with each other**, "Good match" otherwise.

It is skippable on any tap or key, because a flourish you cannot skip stops
being one the second time you see it, and users who ask for reduced motion never
see it at all.

One bug worth recording, because it would have been invisible until it mattered:
a box in the reel used to remove itself when its photograph failed to load. The
reel lands by arithmetic — item *n* sits at *n* × pitch — so a single 404 would
have shifted every box after it and stopped the reel on the wrong frame. The
image goes now; the 150px hole stays.

## Where it lives right now

| | |
| --- | --- |
| **Live theme** | `PDP v2 + LensAdvizor button (Claude)` — **untouched**. The quiz is not on it. |
| **Go-live candidate** | `Fitting Room LIVE candidate (Claude)` (160837566604), a duplicate of the live theme with the quiz installed. **Unpublished.** |
| **Scratch preview** | `Fitting Room preview (do not publish)` (157330604172). A generation behind the live theme's chrome; kept for quick iteration. |
| **Page** | `/pages/fitting-room`, template suffix `fitting-room`, published. |

The page template holds the quiz **alone** — no `main-page` section — so there
is no page title or body copy above it. The quiz is the page.

Because the template is `page.fitting-room.json` and only the candidate theme
has that file, the page falls back to the ordinary page template on the live
theme and renders empty there. That is deliberate: the page exists and is
reachable, but there is nothing to see until the candidate theme is published.

**To go live:** publish `Fitting Room LIVE candidate (Claude)` from Online
Store → Themes, then add `/pages/fitting-room` to the navigation. Nothing in
this repository publishes a theme, and nothing should.

Four files make up the install, and they are inert until a template references
the section:

```
sections/shades-quiz.liquid        the section, its schema, the product index
sections/shades-quiz-card.liquid   the Section Rendering API endpoint for cards
assets/shades-quiz.css             the stylesheet
assets/shades-quiz.js              the engine and the interface
```

### Checking an upload actually landed

`themeFilesUpsert` returns an empty `upsertedThemeFiles` array even on success,
and when its `body: { type: URL }` fetch races a freshly-pushed commit the
write can be skipped while the file-checksum query still reports the expected
value. Verify a deploy by comparing the local `md5sum` against the theme's
`checksumMd5` **and its `size` and `updatedAt`** — a stale `updatedAt` is the
tell. Shopify's `theme_bash` and `theme_screenshot` tools share a workspace
snapshot taken when a theme is first touched, so neither is a reliable witness
to a later upload.

### Still open

- **The monthly `quiz_rank` Routine has no Shopify connector.** It fires on the
  1st and will report that it cannot reach the store rather than half-run.
  Attach Shopify to it in the claude.ai Routines UI. Until the quiz has been
  live for a month there is nothing for it to learn from anyway.
- **Phone capture is switched off** (`collect_phone`, default false) for the
  pilot. The result is what the customer answered five questions for, and a
  form in front of it costs completions. The capture stays in the code for when
  the quiz has earned the ask.
- **The tint question is built and switched off** (`ask_tint`, default false).
  Only 39 of 271 product descriptions mention lens tint and nothing else
  records it, so there is no data to answer against. Turning it on without
  populating `custom.lens_tint` would ask a question the engine cannot use.
- **`preview/quiz-products.json` is a stale snapshot** (232 rows against 258
  live). It only affects local testing and the sweep numbers quoted in this
  document; the section builds its index live on every render.

## It looks like the rest of the store, by construction

The quiz declares almost no colours, typefaces or spacing of its own. It reads
the theme's own custom properties — `--color-background`, `--color-foreground`,
`--font-body-family`, `--font-heading-family`, `--buttons-radius`,
`--page-margin-desktop`, `--product-card-*` and the rest. Change a colour or a
font in the theme editor and the quiz moves with it. Nothing here needs
re-styling when the storefront is re-styled.

**The recommendations are the theme's own product cards.** They are not a
lookalike rebuilt in JavaScript — the section fetches `card-product` through
the Section Rendering API, so the results carry the same badges, price
formatting and sale highlighting as every collection page.

Every `var()` in the stylesheet carries a fallback matching the current theme
settings, so nothing collapses if a property is missing.

## Files

| File | |
| --- | --- |
| `sections/shades-quiz.liquid` | The section, the product index and the theme-editor schema |
| `sections/shades-quiz-card.liquid` | Renders one theme product card, fetched per result |
| `assets/shades-quiz.css` | Layout, drawn entirely from the theme's tokens |
| `assets/shades-quiz.js` | The fitting logic and the whole interface |
| `preview/quiz.html` | Static preview — open in a browser, no store needed |
| `preview/build-preview.py` | Regenerates the preview from the section, so the two cannot drift |
| `preview/liquid-test.js` | Renders the section through a real Liquid engine and asserts the product index is populated |

## Install

1. **Online Store → Themes → ⋯ → Edit code**
2. **Assets → Add a new asset** → upload `shades-quiz.css` and `shades-quiz.js`
3. **Sections → Add a new section** → name it `shades-quiz` → paste in `sections/shades-quiz.liquid`
4. **Sections → Add a new section** → name it `shades-quiz-card` → paste in `sections/shades-quiz-card.liquid`
5. **Customize → Add section → Shades fitting quiz**

Step 4 is what makes the results use your own product cards. Skip it and the
quiz still works — it falls back to a simple built-in card built from the same
theme tokens — but the cards will not carry your badges or sale styling.

It works with zero configuration otherwise. Every collection it reads is already
pre-filled with the handle this store uses.

Where to put it: its own page (`/pages/find-your-frames`) linked from the nav
is the usual answer, because it wants the whole screen. It also works dropped
on the home page under the hero.

## How it decides

**It does not read tags.** The catalogue is essentially untagged — 5 products
out of 277 carry one — so tags would have produced a quiz that recommended the
same four frames to everyone. Traits come from **collection membership**, read
through `product.collections` at render time.

Collections are the **only** source. An earlier version also read the product
title — "Classic" meant vintage, "Gold" meant luxe, "Y2k" meant techno — and it
was wrong often enough to matter: Offset Clubmaster in *Black Gold* was leading
the Daily Luxe shelf on the strength of the word *Gold*, and it is not in Daily
Luxe. A word in a product name is a guess about merchandising. The collection
**is** the merchandising, so the collection is what counts.

That has a useful consequence: **the quiz re-merchandises itself.** Put a frame
in `techno` and it starts being offered to people who pick the techno aesthetic.
Take it out and it stops. No re-tagging, no re-coding, no re-deploying — and no
way for a product name to overrule a decision made in the admin.

These nineteen collections are wired in already:

| Signal | Collections |
| --- | --- |
| Frame shape | Rectangular, Oval, Round, Cateye, Rimless, Wraparound, Oversized, Geometric |
| Who it's for | Men, Women |
| Frame size | Small Face Types, Medium Face Type, Large Face Types |
| Aesthetic | Daily Luxe, Summer Is Coming, Techno, Vintage |
| Use case | Polarised Sports |
| Candidate pool only | Sale |

Shape, size and vibe are the three the customer is actually asked about, and
they are the three the shelf is built from.

**Gender is read as the shop means it.** Of the 285 active frames, 121 sit in
both Men's and Women's, six sit in neither, and about 105 sit in exactly one.
The first two groups are not a statement, so for them gender is a lean: a frame
in the range asked for scores +6, a frame in neither scores nothing and still
ranks. The third group *is* a statement — somebody filed that frame under one
gender and not the other — so a frame filed under the other gender alone is
excluded outright. That is the file's only hard gender filter, and it is what
stops a cat-eye filed in Women's from reaching a men's shelf. Picking
"doesn't matter" excludes nothing.

The filter costs nothing in coverage: all 1,080 fittings still return a full ten
frames. But it does mean the collections are now load-bearing. Forty-one active
frames are filed under one gender while their own copy says "Unisex" — three of
them have "unisex" in the title. If any of those belong to both audiences, add
them to the other collection; the quiz will pick it up on the next render.

Each is a setting, so if a collection is renamed or replaced, re-point it in the
theme editor rather than in code.

The one exception is `JUDGED` — a short, documented table for the frames that
sit in no shape collection at all, described further down. It is a fallback, not
a source: file the frame into a shape collection and the collection wins.

### What the quiz learns

Every link on the result carries UTM attribution
(`utm_source=fitting-room&utm_medium=quiz&utm_content=<profile>`), so Shopify's
own analytics can say which frames the quiz sent people to and which of those
turned into orders. That verdict is written back to each product's
`custom.quiz_rank` metafield (product, `number_decimal`, storefront-readable —
the definition exists on the store), read at render time and applied as a
bounded −2…+5 term. A frame with no history is un-boosted, never buried, which
is the right starting point for anything new.

Pooled as the **mean** across a line's colourways, not the sum — a line split
six ways should not out-earn one sold as a single product.

Refreshed **monthly** — the queries, the scoring formula and the write-back are
in [`quiz-rank-refresh.md`](quiz-rank-refresh.md), and a Routine runs it on the
1st. Turn it off with the *Use learned ranking* setting if the numbers ever look
wrong; nothing else changes.

### Proven performers

Two more live signals decide between frames that fit equally well. Both are read
at render time, so neither can go stale:

- **Reviews**, from the review app's metafields. Credit scales with how many
  people actually said it, saturating at 40, so one five-star review cannot
  outrank a line with eighty. Below 3.5 stars a frame is pushed down, not merely
  un-boosted.
- **Stock depth**, on a log curve — the step from 10 units to 100 matters far
  more than 800 to 900. Deep stock is the signal to push: the line was bought
  into, it won't sell out under the customer mid-fitting, and it's the range the
  shop stands behind.

Both are **pooled across every colourway of a line** before anything is scored.
Without that, a line split one product per colour is structurally punished — its
stock and reviews divided four ways, while a line keeping its colours as
variants presents its full depth in one row. The colourway shown on the shelf is
then the one actually in depth, not whichever sorts first alphabetically.

### Fit qualifies, performance orders

The order of operations matters, and getting it wrong is how one frame ends up
recommended to everybody:

1. **Fit is a gate.** A frame must *positively* suit the face to be shown at
   all. Negative fit is excluded, and so is neutral — a frame carrying opposing
   shape traits that cancel to zero is not a recommendation. Serendipity 2.0 is
   both rimless and rectangular, which cancels on a square face and on a long
   one, and it is now correctly absent from both.
2. **Taste modifies.** The aesthetic is worth roughly what a shape trait is
   worth, so saying "vintage" genuinely reorders the shelf.
3. **Performance breaks ties.** Reviews and stock depth are capped at about six
   points combined. They are face-independent — a deep line earns the same
   credit against every face — so left unbounded they stop being a tiebreaker
   and become a thumb on the scale. At thirteen points, one frame led a third of
   all fittings.

Stock cuts both ways: the curve is centred at ten units, so a line down to its
last one or two is marked *down*, not merely left unrewarded. Recommending a
frame that is about to be unavailable wastes the fitting.

Fit is also summed with **diminishing returns**, because the shape traits are
correlated rather than independent: a frame that is oversized *and* wraparound
*and* round is one shape described three ways, not three separate merits. The
strongest trait counts in full, each additional one at half. Straight addition
produced a long-face winner nothing else could reach — 80% of those fittings,
from a choice of two frames. Penalties are not discounted; a frame wrong for the
face should stay wrong.

### Concentration is usually a catalogue signal

Some faces still concentrate, and that is information rather than a bug. Heart
faces land on Serendipity 2.0 in about seven of ten fittings — it is the
best-fitting rimless line *and* by far the deepest stocked, and there simply
are not many well-stocked rimless frames to compete. Long faces are similar.

When one frame dominates a face shape, the fix is usually stock or
merchandising, not scoring: more depth in that shape, or a collection
membership that is wrong. A rimless frame sitting in Rectangular is what makes
it eligible on angular faces at all.

### The snapshot is not the source

`preview/quiz-products.json` is a point-in-time capture of the catalogue, used
only so the standalone preview can run without a store. The section itself never
reads it — on the storefront every trait comes from `product.collections` at
render time. When collections change in Shopify the live quiz follows
immediately; only the preview needs re-capturing.

### When a strong seller doesn't appear

Almost always a collection gap rather than a scoring one, because collections
are the only taxonomy the quiz has. A frame in no shape collection scores zero
on fit and can never place, however well it sells. A frame outside
**Bestsellers** gives up its curation bonus. Both are one-click fixes in
Shopify, and they take effect immediately — nothing needs redeploying.

Membership of **Bestsellers** and **Staff picks** adds a little on top.

Together these are bounded so they rank well-fitting frames against each other
rather than overruling the fit — a bestseller in the wrong shape still loses to
the right shape.

### The fitting table

The rule is contrast, not echo: you give a face the geometry it hasn't got.

The five questions, in order: **who we're fitting**, **which aesthetic**
(chosen from collages of real stock — see above), **how big your face is**,
**what mood today**, and **face shape** — plus a jawline question that only
appears if the face-shape question is skipped.

**Face shape is deliberately last.** It is the only question people hesitate
over — most cannot name their own face shape, which is why it is answered with
six drawn outlines rather than words — and asking it second was asking for the
hardest thing while the visitor had the least invested. Moved to the end, three
easy questions are already answered and the quiz is already moving before it
comes up, so the sunk cost runs the right way. It also pays off visually: the
silhouette is abstract for the whole quiz and this is the step where it becomes
*their* face, one question before the frames appear.

Order is presentational only. The same answers produce the same shelf whichever
sequence they arrive in — scoring reads the finished answer set, not the path.

The face question is laid out as a **grid of drawings** rather than a list: six
outlines three across, label underneath, description dropped. Nobody can *name*
their own face shape — they can only recognise it — so the layout that lets the
eye compare six shapes at once beats the one that asks them to read six
sentences. Its way out says what it actually does (*"I honestly can't tell — ask
me something else"*) instead of the generic skip, because there is a real second
route behind it.

### Where the reveal went

It is its own screen now, described under **The reveal** above. The short
version: the last answer no longer swaps straight to a wall of ten products,
which wasted the one question the quiz was built around.

Restoring a saved result skips it too. They have already seen it.

A lens-tint question used to sit at the end and has been removed. It read the
tint off the product's colourway words, which is a guess about a photograph:
"Emerald" is a frame colour on one line and a lens colour on the next, and a
frame sold in six colourways matched both answers at once. A question that
cannot be answered reliably is worse than no question — it costs the customer a
tap and moves the shelf on noise.

**Who we're fitting** is a light steer toward how each range is styled, not a
filter — almost the whole catalogue is unisex and nothing is hidden from anyone.
Across identical fittings it changes about one frame in four, and diverges
sharply where doctrine does: a diamond face reading women's gets cat-eye first,
reading men's does not.

**Face shape** shows six diagrams rather than six descriptions. People cannot
reliably name their own face shape, and picking the closest of six outlines is a
much easier judgement than deciding whether "cheekbones widest, brow and jaw
narrower" describes them. The shapes are drawn as plain primitives — a circle
for round, a rhombus for diamond — with exaggerated proportions; an earlier
version drew all six as similar tapered paths and they were indistinguishable.

There is no driving option. The only polarised frames in the catalogue are the
sports range, so a driving answer pushed sports wraps at everyone who picked it.

## Capturing a WhatsApp number

Asked after the fitting is scored and before the shelf is shown — the only
moment the number is worth anything to the customer, because the result is what
is being offered in return.

It is never a wall. The answers are already scored, so a refused, failed or
slow submission still shows the frames; the request is fired and not awaited.
Skipping is allowed by default, and **Require it** is off on purpose: forcing it
costs completions, and a number given willingly is worth more than one extracted.
Consent is a ticked box, not an implication, and anyone who has already given a
number is not asked again.

Leads post to the store's own `/contact` form by default, which emails the
number together with the full fitting — face shape, fit, styling, aesthetic,
the aesthetic and the frames matched — so the lead arrives with the context to
act on it.
Point **Where to send leads** at a webhook instead (Bitespeed, Zapier, Klaviyo)
to send it there.

| Face | Pushed toward | Pushed away from |
| --- | --- | --- |
| Round | Rectangular, cat-eye, wraparound, hexagon | Round, oval |
| Square | Round, oval, rimless, aviator | Rectangular, wraparound |
| Oval | Everything — scored on aesthetic instead | — |
| Heart | Rimless, round, oval, aviator | Oversized |
| Long | Oversized, wraparound, round | Slim, rimless |
| Diamond | Cat-eye, oval, rimless, round | Rectangular |

Fit is weighted **3×** above aesthetic and popularity. That matters: without it
a bestseller in the wrong shape outranks the right shape, which is the one
failure a fitting quiz cannot afford. Bestsellers now only break near-ties.

### Persona and mood

**The persona is the aesthetic, and it is a real shelf.** Five of them, each one
a collection on the store, so the option the customer picks and the frames they
get back cannot drift apart:

| Persona | Shelf | Also leans toward |
| --- | --- | --- |
| Maximalist | Oversized | cat-eye, techno |
| High Finance | Daily Luxe | rectangular, round |
| Explorer | Summer Is Coming | rimless, oval |
| After Dark | Techno | wraparound, oversized |
| The Archive | Vintage | round, cat-eye |

The brief asked for four. **The Archive** is the fifth, added because Vintage is
the biggest aesthetic shelf in the store — 57 lines in stock against Daily
Luxe's five — and without a persona pointing at it most of the catalogue is
unreachable. There is deliberately **no "not sure"**: five personas cover the
range, every one has stock behind it, and forcing the choice is what makes the
result read as written about you rather than averaged across everyone.

**The mood is what kind of day it is**, and it is deliberately light — a tenth
of the persona's weight. The persona picks the shelf; the mood only re-weights
inside it and tilts which way the six alternates lean.

The brief asked for chic / classy / rager / chill / timeless. Chic, classy and
timeless are three words for one axis — how dressed-up — and offering all three
makes the customer arbitrate between synonyms, which is the quickest way to make
a fun question feel like a form. Four moods instead, each clearly a different
day: **Sharp**, **Quiet**, **Loud**, **Easy**.

### The name

Persona × mood gives **twenty archetypes**, each written for the pair rather
than stitched from two halves. Maximalist and Loud is THE HEADLINER; After Dark
and Quiet is THE GHOST; High Finance and Easy is THE SILENT PARTNER. A name that
only read off the persona would be the same five results the shop already sells,
and the customer would notice — the whole point of asking a second taste
question is that the answer has to change what comes back.

### The shelf comes in two halves

Ten frames ranked in one column read as ten answers to the same question, and
they are not. Past the first few the named aesthetic runs out and the list
starts filling with frames that fit the face but are nothing like what was asked
for — a round luxe frame turning up fourth on a futuristic fitting looks like
the quiz misheard.

So the result is split, and labelled:

- **The first four** are the answer. They fit the face *and* carry the aesthetic
  that was asked for.
- **The six below the line** are offered as what they are: frames that fit this
  face just as well, in a different mood, in case the mood is negotiable. The
  divider says so in as many words — *"Same face, different mood — not techno,
  but they fit you just as well."*

The second half is deliberately **not** the named shelf, even when that shelf
has more to give. Four techno frames answer a techno question; the fifth through
tenth techno frame is a longer list of the same idea. And it is spread one frame
per aesthetic before any aesthetic gets a second, so the six read as a tour of
the range rather than six of whatever ranked next.

Each aesthetic's representative is taken at a **rotating offset** rather than
always its best frame. Always taking the best made one frame the face of a whole
aesthetic: Sterling is the strongest frame in Daily Luxe, so it took the luxe
slot on every shelf that was not High Finance — 583 of 1,440 fittings on top of
the 430 it legitimately led, putting it on seven shelves in ten. The offset is
derived from the answers, so a given fitting always returns the same shelf —
this is a rotation, not randomness — while different fittings meet different
faces of the same aesthetic. Sterling now appears on 56%, and the luxe slot
rotates between Sterling, Nero and Oslo.

When no aesthetic was named there is nothing to differ from, so the second half
is simply spread across the shelves — *"A wider look: one from each corner of
the range, all of them cut for your face."*

If the named shelf is too thin to fill four — it never is on this catalogue, but
it could be — the first half tops up from the best of the rest and the divider
copy softens to match, because the line promises a change of aesthetic and must
not promise one it did not deliver.

### The shelf you name outranks the fit

Sport used to narrow outright. There are ten polarised frames in stock, most of
them wraparounds, and four of the six face shapes read a wraparound as a mild
negative — so the hard filter left **216 of the 1,296 fittings with a shelf of
seven frames or fewer**, and a square-faced customer who asked for sport was
shown round luxe frames instead.

The rule that replaced it: **a frame from the shelf the customer named by
hand is never gated out on shape.** The fit penalty stays in its score, so the
best-fitting sports frame leads and the worst-fitting one comes last — but they
are all sports frames, which is what was asked for. Everything else still has to
positively suit the face to appear at all.

### The width question

Nobody owns a pupillometer, so the quiz never asks for a measurement. It asks
how sunglasses *currently sit*:

- *They slide down my nose* → the frame is too wide → the **Small Face Types** collection leads, Large is pushed down hard
- *They sit about right* → **Medium Face Type** leads, with Small and Large both still in play
- *They press on my temples* → **Large Face Types** leads, Small is pushed down hard
- *They look small on me* → Large plus **Oversized**, for statement widths

Each option reads straight onto the shop's own size collections, so re-filing a
frame in Shopify moves it in the quiz on the next page load.

**The size question is asked outright** — *"Your face — honestly?"*, answered by
comparing three faces at three widths wearing the same frame. It used to ask how
sunglasses currently sit on your nose, on the theory that nobody knows their own
frame width; but everybody knows whether their face is small, medium or large,
nobody enjoys being asked about their nose, and the indirect version made the
customer do arithmetic to answer a question they already knew. Three options
rather than four: the old *"they look small on me"* was a taste for big frames
wearing a size's clothes, and that is what the Maximalist persona is for.

**Size is a gate.** A frame in none of the three size collections has no stated
width, and is not recommended at all — the shop's instruction, and the right
one: a fitting quiz that guesses at width is not fitting anything. Sixteen live
frames are currently excluded by this, Aurora (146 units) and Spectre (86) among
them; filing them puts them back in play immediately. The size *preference*
stays soft on top of the gate, because plenty of frames sit in two or three of
the collections at once.

### Colourways

`[ Apollo ] Rectangular Unisex Sunglasses : Black` — the house naming
convention is load-bearing. The alias in brackets is what stops four colourways
of one frame from filling the entire result. Results show one row per alias with
a *"5 colourways"* note, so the customer still learns the other colours exist.

## What the customer gets

An alias in the house style — `[ THE ARCHIVIST ]`, `[ THE OPERATOR ]`,
`[ THE ICON ]`, `[ THE GLACIER ]`, `[ THE SPRINTER ]`, `[ THE REGULAR ]`,
`[ THE PURIST ]` — then a plain-English verdict explaining *why* that shape
suits that face, a spec read-out of the four inputs used, and the frames
themselves with the best fit flagged.

The explanation is the point. A quiz that just spits out products reads as a
sales funnel; one that tells you a strong jaw is already doing the geometry
reads as a fitting.

## Details worth knowing

- **Skipping is handled.** "Not sure" on the face question asks about the
  jawline instead, which most people can answer, and infers the shape from it.
- **Arrow keys walk the options** and Enter or Space picks, on every question.
- **Out of stock** frames are hidden by default and can be shown instead.
  Availability is scored, not assumed; plenty of active products sit at zero.
- **The result is remembered** in `localStorage` — returning visitors are
  offered it back. Nothing is transmitted anywhere.
- **Quick-add is off** on the result cards. These frames come in colourways, so
  the customer should land on the product page and choose one.
- **Analytics.** `psq:start`, `psq:answer` and `psq:complete` fire as DOM events
  on the section and are pushed to `window.dataLayer` when GTM is present. The
  complete event carries the face shape, archetype and product handles.

## Settings worth knowing

| Setting | Notes |
| --- | --- |
| Use the theme's own product cards | On by default. Falls back to a built-in card if the companion section is missing |
| Frames to recommend | 4–16, default 10 |
| Hide sold-out frames | On by default |
| Frames read per collection | Liquid reads at most 50 products per collection in one pass, so 50 is the ceiling and the right value |
| Fallback collection | Linked when a fitting is too narrow, and from the no-JavaScript message |
| Intro stat line | `{count}` is replaced with the live number of distinct in-stock frames; clear the field to hide it |
| Collection pickers | Nineteen of them — re-point any signal without touching code |
| Use learned ranking | On by default; reads `custom.quiz_rank` |

The questions and the scoring live in `assets/shades-quiz.js`, in two clearly
marked blocks at the top of the file — `FIT` and `QUESTIONS`. Both are plain
data. Change the numbers to change the recommendations.

## Testing

Two harnesses, and they cover different halves:

- `preview/quiz.html` exercises the **scoring and the interface** against a real
  catalogue snapshot — but the snapshot is built by a Python script that mimics
  the section, so it never executes a line of Liquid.
- `preview/liquid-test.js` renders the **actual template** through a Liquid
  engine with mock Shopify globals and asserts the product index comes out
  populated, non-eyewear is excluded, traits resolve from collection handles,
  inventory sums across variants, review metafields are read and colourways are
  captured.

Run the second one after any change to the `.liquid`. A template can render
perfectly and still emit an empty index — that failure is silent, reaches the
storefront, and looks to a customer like a quiz that recommends nothing.

## Verified

Node against a live 178-frame snapshot of the catalogue, and headless Chromium
against `preview/quiz.html`:

- **All 432 answer combinations** (3 genders × 6 faces × 4 fits × 6 vibes)
  return a **full shelf of ten**. None comes up short.
- **98 different frames** appear across those runs and **60 different frames**
  take the top slot, the most frequent at 11% — proven lines lead without one
  product owning the quiz.
- The split holds everywhere: **all 432** produce a full shelf with **no
  duplicates** and **no on-shelf frame leaking into a block that promises a
  different aesthetic**. Four of the six aesthetics fill the top block outright;
  **sport cannot**, because the Polarised Sports collection holds three frame
  lines, so those fittings correctly get the softened divider instead.
- **Every face shape returns only on-doctrine frames**, with the single
  deliberate exception above: a shelf the customer named by hand.
- Two full end-to-end passes in Chromium — gender → size → vibe → face → lead
  capture → result — return ten cards each with no JavaScript errors, and the
  shelves are identical to the ones the old question order produced.
- The skip path still works from the back of the quiz: skipping face turns
  "step 4 of 4" into "step 5 of 5", the jawline question infers the shape, and
  the read-out says so.
- `preview/liquid-test.js` renders the real template and finds the index
  populated.

## The judgement calls

Fifteen live frames sit in no shape collection and have no shape word in their
title, and the shop's own view is that they are genuinely hard to categorise —
Contour and Tresor are neither rectangular nor round nor anything else with a
name. A frame with no shape cannot be fitted to a face, so left alone they would
never be recommended at all, which is the wrong answer for three of the deepest
lines in the catalogue.

So `JUDGED`, in `assets/shades-quiz.js`, makes the call. Each row is read off
the product's own copy — lens and frame dimensions where the description gives
them, the silhouette where it describes one — and the reasoning sits in a
comment next to it, so it can be argued with:

| Frame | Read as | From |
| --- | --- | --- |
| Contour | slim rectangle | lens 53 × 38 on a 145 frame, 32 g, "sleek cutline" |
| Isla | slim oval | "a sleek metal frame carved into a bold, elongated silhouette" |
| Limited Edition | oversized | "the oversized silhouette and tinted lenses" |
| Fluff | oversized | frame 144, lens 68 — the lens is most of the frame |
| Vogue | oversized round | lens 53 × 53, and the name is Inflated |
| Venom | cat-eye wrap | "futuristic sculpted cat-eye silhouette … sleek wrap design" |
| Marina | oversized rectangle | "a chunky frame with tinted lenses" |
| Amber | oversized wrap | lens 71 wide × 39 high — wide and shallow is a wrap |
| Mongul | oversized wrap | "full-coverage visor silhouette", lens 68 × 45 |
| Tresor | slim wrap | **low confidence** — no copy, no dimensions |
| Grace | cat-eye | **low confidence** — one line of ad copy |
| Katana | wrap | **low confidence** — no geometry given |

Two safeguards. The fit an inferred shape earns is **discounted 20%**, so a
frame whose shape the shop actually stated outranks a guess at equal everything
else. And the table is a **fallback, not an override**: file the frame into a
shape collection and the collection wins, and the row stops doing anything.

The three marked low confidence are guesses from the name and the category
alone. The product photography would settle them; correcting a row is one line.

## Sold-out styles

Roughly half the catalogue is in draft — sold-out styles going back four years.
That is deliberate, and the quiz handles it without being told: Liquid's
`collection.products` never returns a draft product, so they are not in the
index at all. Of 315 products across the nineteen collections, 178 reach the
quiz. Sold-out *active* frames are filtered again at rank time by the
**Hide sold-out frames** setting, and a line running low is marked down by the
scarcity ramp before it ever runs out.

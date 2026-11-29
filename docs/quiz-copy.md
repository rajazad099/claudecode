# THE FITTING ROOM — every word, in order

Current copy, exactly as it renders. Edit anything in this file and hand it
back; I'll put it live. Nothing here changes the scoring — it's all wording.

**Five questions are asked.** Two more exist and only appear conditionally:
the tint question is switched off for the pilot, and the jawline question only
appears if someone skips face shape.

---

## 1 — Gender · `gender`
*Three plain pills. Decides which range leads, and hard-excludes frames the
shop filed under the other gender only.*

> ### Who are we fitting?
> Pick "doesn't matter" and the whole range is in play.

| Option | Sub-line |
| --- | --- |
| Women's | The women's range |
| Men's | The men's range |
| Doesn't matter | Unisex — fit and taste decide it |

---

## 2 — Aesthetic · `persona`
*Five tiles, each carrying one of your editorial images. This is the big one:
it picks the shelf the first four results come from.*

> ### Which of these is *you*?
> Go on the look, not the label. This decides the shelf the first four come from.

| Option | Sub-line | Shelf it pulls from |
| --- | --- | --- |
| Maximalist | Big frames, loud colour, seen from across the room | Oversized |
| High Finance | Quiet money. The good acetate, the colours that never date | Daily Luxe |
| Explorer | Holiday pairs — rimless, metal, built for glare and salt | Summer Is Coming |
| After Dark | Futuristic wraps and chrome, for rooms with no daylight | Techno |
| The Archive | 90s metal, tortoise, frames that already had a life | Vintage |

---

## 3 — Face size · `size`
*Three tiles with drawn faces at three widths. Hard gate: a frame with no size
collection is never recommended.*

> ### Your face — honestly?
> Across the cheekbones, not up and down. Pick the one you would call yourself.

| Option | Sub-line |
| --- | --- |
| Small | Narrow across. Most frames swamp you. |
| Medium | Standard. Most things sit right. |
| Large | Broad across. You need the width. |

---

## 4 — Mood · `mood`
*Four plain pills, deliberately light scoring. Reorders within the shelf; never
changes it. Also half of the frame-type name you get at the end.*

> ### And today?
> Same person, different day. This tilts the picks rather than changing the shelf.

| Option | Sub-line |
| --- | --- |
| Sharp | Dressed, considered, somewhere good |
| Quiet | Nothing shouting. Nothing to regret |
| Loud | Out late, and happy to be looked at |
| Easy | Errands, sun, nothing to prove |

---

## 5 — Lens tint · `tint` — **OFF**
*Built, scored, and switched off. Only 39 of 271 product descriptions mention
tint and nothing else records it, so there is no data to answer against. Turn
on with the "Ask about lens tint" setting once `custom.lens_tint` is populated.*

> ### How dark do you like them?
> Only the frames we have a lens on record for will shift — the rest stay in the running.

| Option | Sub-line |
| --- | --- |
| Mild | You can still see my eyes |
| Strong | Dark. I am hiding back here |
| Either | Fit matters more than the lens |

---

## 6 — Face shape · `face`
*Six tiles with drawn outlines. Asked last on purpose: it's the only question
people hesitate over, and by now they've answered three easy ones.*

> ### Last one — which of these is closest to your face?
> Most people are between two. Go with the closer one.

**Behind "How do I tell?" —**
1. Hair back, straight on to a mirror — or the selfie camera, not held above you.
2. Find the widest part: forehead, cheekbones or jaw.
3. Then ask whether the chin comes to a point or squares off.

**Way out:** I honestly can't tell — ask me something else

| Option | Sub-line |
| --- | --- |
| Oval | Longer than wide, tapering gently to the chin |
| Round | Full cheeks, soft chin, about as wide as it is long |
| Square | Jaw and forehead near the same width, corners defined |
| Heart | Widest at the brow, narrowing to a pointed chin |
| Long | Clearly longer than it is wide, forehead to chin |
| Diamond | Cheekbones the widest part, brow and jaw narrower |

---

## 7 — Jawline · `jaw` — only if face shape is skipped
*The second route. Infers the face shape from an easier question.*

> ### Your jawline, honestly?
> This tells us the same thing, from an easier angle.

| Option | Infers |
| --- | --- |
| Soft and curved — No hard corners anywhere | Round |
| Sharp and angular — A jaw you could set a ruler against | Square |
| Narrow and pointed — Comes to a point at the chin | Heart |
| Even, in proportion — Nothing especially wide or narrow | Oval |

---

# The screens around them

## Opening

> **THE FITTING ROOM**
> ### Find the frames that *fit your face*.
> Five questions, mostly spent looking at sunglasses. We read your face and what
> you actually like — then pull the ten that match.
>
> FITTING FROM [N] FRAMES IN STOCK TODAY.
>
> **[ Begin ]**   ·   Show my last result

`[N]` is counted live from frames actually in stock, so it can't go stale.

## The reveal

> ### Reading your *fit*…
> Face, size, and the look you picked.

…then the reel stops and it becomes:

> ### Your frame type is
> # THE CURATOR
> *(one line describing the type)*
> `archival`  `worn-in`  `quiet`  `narrow fit`  `oval`
> **Good match** / **Strong match**

"Strong match" only appears when the answers actually agreed with each other —
face given directly, aesthetic picked, size given. Otherwise "Good match".

## The shelf

> THE FOUR THAT FIT YOU BEST
> *(four cards)*
> SAME FACE, DIFFERENT MOOD
> *(six cards)*
>
> Take it again · Explore the full collection · Copy my result

The second divider changes with the situation: "Next best on shape" when the
shelf came up short, "One from each corner of the range" when no aesthetic was
picked.

---

# The twenty frame types

Persona × mood. These are the names people get at the end.

| | Sharp | Quiet | Loud | Easy |
| --- | --- | --- | --- | --- |
| **Maximalist** | | | | |
| **High Finance** | | | | |
| **Explorer** | | | | |
| **After Dark** | | | THE RINGLEADER | |
| **The Archive** | THE CURATOR | | | |

*(Ask me and I'll fill in all twenty — left mostly blank here so the question
copy stays the focus.)*

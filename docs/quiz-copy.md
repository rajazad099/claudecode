# THE FITTING ROOM — every word, in order

Current copy, exactly as it renders. Edit anything here and hand it back; I'll
put it live. Nothing in this file changes the scoring — it's all wording.

**Five questions are asked.** Two more exist and only appear conditionally: the
tint question is switched off for the pilot, and the jawline question only
appears if someone skips face shape.

The scoring behind each answer is shown in braces. `{}` means the answer is
cosmetic and changes nothing.

---

## 1 — Who is this *for*? · `gender`
*Three plain pills. Decides which range leads, and hard-excludes frames the
shop filed under the other gender only.*

| Option | Sub-line | Scores |
| --- | --- | --- |
| Her | The women's range leads | `women:6` |
| Him | The men's range leads | `men:6` |
| Not relevant | Taste decides. It usually does | — |

---

## 2 — Pick your *villain*. · `persona`
*Six tiles, each carrying a moodboard image, and a separate image for men and
for women. This is the big one: it picks the shelf the first four results come
from.*

| Option | Sub-line | Shelf it pulls from |
| --- | --- | --- |
| The Old Money Mafia | Gold legs, no logo. Nothing you own has a year | Daily Luxe |
| The Private School Anarchist | Y2K metal, archive tortoise. Dressed well, behaving badly | Vintage |
| The Retired Supermodel | Thin, low, 90s. Looks like you are not trying. You are | Oval |
| The Techno Tyrant | Shields, chrome, wraps. Daylight is for other people | Techno |
| The Euro Summer Enthusiast | Light tints and thin metal. Permanently one week from a boat | Summer Is Coming |
| The Maximalist | Enormous, coloured, unmissable. Subtlety is a different shop | Oversized |

---

## 3 — Your face. *Honestly*. · `size`
*Three tiles with drawn faces at three widths. Hard gate: a frame in none of
the three size collections is never recommended.*

| Option | Sub-line | Scores |
| --- | --- | --- |
| Small | Narrow. Most frames wear you | `small:10 medium:2 large:-6` |
| Medium | Standard issue. Most things land | `medium:10 small:2 large:2` |
| Large | Broad. You need the width and you know it | `large:10 medium:2 small:-6` |

---

## 4 — Your *spirit animal*. Be honest. · `spirit`
*Cosmetic. Scores nothing, filters nothing. It exists to set the tone and to
pick the second half of the name you get at the end — persona × spirit is the
thirty archetypes.*

| Option | Sub-line |
| --- | --- |
| Panther | Silent, black, already behind you |
| Swan | Serene on top. Paddling like hell |
| Fox | Clever. Occasionally too clever |
| Greyhound | Built for speed. Asleep by nine |
| Crow | Hoards shiny things. No apology |

---

## 5 — How much are you *hiding*? · `tint` — **OFF**
*Built, scored, and switched off. Only 39 of 270 product descriptions mention
tint and nothing else records it, so there is no data to answer against. Turn
on with the "Ask about lens tint" setting once `custom.lens_tint` is populated.*

| Option | Sub-line | Scores |
| --- | --- | --- |
| Mild | You can still see my eyes | `tint-mild:8` |
| Strong | Dark. I am hiding back here | `tint-strong:8` |
| Either | Fit matters more than the lens | — |

---

## 6 — Last one. Which is *yours*? · `face`
*Six tiles with drawn outlines. Asked last on purpose: it's the only question
people hesitate over, and by now they've answered three easy ones.*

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

## 7 — Fine. Your *jaw*, then. · `jaw` — only if face shape is skipped
*The second route. Infers the face shape from an easier question.*

| Option | Sub-line | Infers |
| --- | --- | --- |
| Soft and curved | No hard corners anywhere | Round |
| Sharp and angular | A jaw you could set a ruler against | Square |
| Narrow and pointed | Comes to a point at the chin | Heart |
| Even, in proportion | Nothing especially wide or narrow | Oval |

---

# The screens around them

## Opening

> *(the hero band — the lineup, cropped at 34%)*
>
> **THE FITTING ROOM**
> ### Five questions. Then we tell you *who you are*.
>
> FITTING FROM [N] FRAMES IN STOCK TODAY.
>
> **[ Begin ]**   ·   Show my last result

`[N]` is counted live from frames actually in stock, so it can't go stale.

## The reveal

> ### Reading your *fit*…
> Face, size, and the villain you picked.

…then the reel stops and it becomes:

> ### You are
> # THE CONSIGLIERE
> *You do not raise your voice. You have never once had to.*
> `luxe`  `silent`  `narrow fit`  `oval`
> **Good match** / **Strong match**

"Strong match" only appears when the answers agreed with each other — face
given directly, villain picked, size given. Otherwise "Good match".

## The shelf

> THE FOUR THAT ARE YOURS
> *(four cards)*
> SAME FACE, DIFFERENT MOOD
> *(six cards)*
>
> Take it again · Explore the full collection · Copy my result

The second divider changes with the situation: "Next best on shape" when the
shelf came up short, "One from each corner of the range" when no villain was
picked.

---

# The thirty archetypes

Villain × spirit animal. These are the names people get at the end — six
villains, five animals, thirty names. `docs/fitting-room.md` lists them in
full; `ARCHETYPES` in `assets/shades-quiz.js` is the source of truth.

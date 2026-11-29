/*
 * PROJECT SHADES — THE FITTING ROOM  (PS-003)
 * Progressive enhancement. The section renders and reads fine without this file;
 * this is what makes it move and score.
 *
 * WHERE THE INTELLIGENCE LIVES
 * ----------------------------
 *  FIT      - optical fitting rules. Face shape vs frame shape, the real ones:
 *             you contrast a face, you don't echo it. A round face wants angles,
 *             a square face wants curves.
 *  QUESTIONS- the six questions, their options, and what each option scores.
 *  read()   - turns a product title into traits. The catalogue is untagged, so
 *             collections carry most of the signal and the title carries the rest.
 *  rank()   - scores every candidate, dedupes colourways, returns the shelf.
 *
 * All of it is data. Change the numbers, change the recommendations — no
 * restructuring required.
 */
(function () {
  'use strict';

  /* ---------------------------------------------------------------- fitting */

  /* Points added to a frame carrying that trait, for a face of this shape.
     Negative = actively wrong for this face, and we want it to lose. */
  /* Fit is the whole premise, so the fitting table outweighs taste and
     merchandising rather than competing with them. Without this a bestseller
     in the wrong shape outranks the right shape, which is the one failure
     mode a fitting quiz cannot have. */
  var FIT_WEIGHT = 3;

  /* THE FIVE PERSONAS.

     Each is one collection on the store, and that collection is the persona's
     shelf: the thing the first four recommendations are drawn from. `lead` is
     the trait that defines the shelf; `score` is what the answer is worth,
     including the secondary shapes that belong to the look.

     Deliberately no "not sure" option. Five personas cover the catalogue, every
     one of them is a real shelf with stock behind it, and forcing the choice is
     what makes the result feel like it was written about you rather than
     averaged across everyone. */
  var PERSONAS = [
    {
      v: 'oldmoney', lead: 'luxe',
      l: 'The Old Money Mafia',
      s: 'Gold legs, no logo. Nothing you own has a year',
      score: { luxe: 10, rect: 3, round: 2 }
    },
    {
      v: 'anarchist', lead: 'vint',
      l: 'The Private School Anarchist',
      s: 'Y2K metal, archive tortoise. Dressed well, behaving badly',
      score: { vint: 10, round: 2, cate: 2 }
    },
    {
      /* Slim oval is the shelf here, not Vintage. "Effortlessly cool" in the
         brief means 90s model-off-duty — thin, low, unbothered — and that is
         the Oval collection, which no persona pointed at before. It also
         stops this one colliding with the Anarchist, which owns Vintage. */
      v: 'supermodel', lead: 'oval',
      l: 'The Retired Supermodel',
      s: 'Thin, low, 90s. Looks like you are not trying. You are',
      score: { oval: 10, riml: 3, cate: 2 }
    },
    {
      v: 'tyrant', lead: 'tech',
      l: 'The Techno Tyrant',
      s: 'Shields, chrome, wraps. Daylight is for other people',
      score: { tech: 10, wrap: 5, ovsz: 2 }
    },
    {
      v: 'eurosummer', lead: 'summer',
      l: 'The Euro Summer Enthusiast',
      s: 'Light tints and thin metal. Permanently one week from a boat',
      score: { summer: 10, riml: 5, oval: 2 }
    },
    {
      v: 'maximalist', lead: 'ovsz',
      l: 'The Maximalist',
      s: 'Enormous, coloured, unmissable. Subtlety is a different shop',
      score: { ovsz: 10, cate: 4, tech: 3, small: -2 }
    }
  ];


  /* Three faces at the widths the question is asking about, each wearing the
     same frame, so the choice is made by comparing pictures rather than by
     deciding what "medium" means. */
  var SIZE_GLYPH = {
    small:  '<ellipse cx="32" cy="30" rx="12" ry="20"/><rect x="22" y="25" width="9" height="7" rx="2"/>' +
            '<rect x="33" y="25" width="9" height="7" rx="2"/><path d="M31 28h2M22 27l-4-1M42 27l4-1"/>',
    medium: '<ellipse cx="32" cy="30" rx="17" ry="21"/><rect x="18" y="24" width="12" height="9" rx="2"/>' +
            '<rect x="34" y="24" width="12" height="9" rx="2"/><path d="M30 28h4M18 26l-5-2M46 26l5-2"/>',
    large:  '<ellipse cx="32" cy="30" rx="22" ry="22"/><rect x="13" y="23" width="16" height="11" rx="2"/>' +
            '<rect x="35" y="23" width="16" height="11" rx="2"/><path d="M29 28h6M13 25l-6-2M51 25l6-2"/>'
  };

  var SHELVES = PERSONAS.map(function (p) { return p.lead; });

  function personaFor(v) {
    for (var i = 0; i < PERSONAS.length; i++) if (PERSONAS[i].v === v) return PERSONAS[i];
    return null;
  }

  /* If the shelf would come up short, neutral-fit frames are allowed back in
     to fill it rather than showing the customer a half-empty result. The
     threshold is the shelf size itself: asking for ten and topping up at eight
     left two gaps on every fitting that needed the top-up at all. */
  var NEUTRAL_FALLBACK_AT = 10;

  var FIT = {
    oval:    { rect: 3, round: 3, cate: 3, oval: 3, riml: 2, wrap: 2, avia: 3, ovsz: 1, geo: 3 },
    round:   { rect: 5, cate: 4, geo: 4, wrap: 3, avia: 2, riml: 1, ovsz: 1, oval: -2, round: -4 },
    square:  { round: 5, oval: 4, riml: 3, cate: 3, avia: 3, ovsz: 1, geo: -1, rect: -3, wrap: -2 },
    heart:   { riml: 5, round: 3, oval: 3, avia: 3, cate: 1, rect: 1, geo: 1, ovsz: -3, wrap: -1 },
    long:    { ovsz: 5, wrap: 4, round: 3, geo: 3, rect: 2, cate: 1, slim: -3, riml: -2 },
    diamond: { cate: 5, oval: 4, riml: 3, round: 3, geo: 2, ovsz: 1, rect: -1, wrap: -1 }
  };

  /* Why each pairing works — shown on the result so the advice is legible,
     not oracular. */
  var WHY = {
    oval:    'An oval face is the neutral one. It carries almost any frame, so we leaned into shape rather than correction.',
    round:   'Angles are what a round face is missing, so we pushed you toward straight brows and defined corners. They add the structure your face doesn’t.',
    square:  'A strong jaw is already doing the geometry. Curves soften it, which is why the round and rimless frames scored hardest for you.',
    heart:   'A wider brow and a narrower chin want weight taken off the top. Rimless and light metal frames do that without shrinking the frame.',
    long:    'Depth is the trick on a longer face. Tall lenses and wraps break the vertical and give the face its width back.',
    diamond: 'Prominent cheekbones want a frame that lifts at the outer edge. Cat-eye and soft oval widen the brow line to match.'
  };

  var FACE_LABEL = {
    oval: 'Oval', round: 'Round', square: 'Square', heart: 'Heart', long: 'Long', diamond: 'Diamond'
  };

  /* Which drawn frame to show on the stage for a given winning trait. */
  var FRAME_FOR = ['ovsz', 'wrap', 'cate', 'riml', 'rect', 'round', 'oval'];

  /* Small diagrams for the face-shape options. Most people cannot name their
     own face shape from a written description — being shown six outlines and
     picking the closest is a far easier judgement than reading "cheekbones
     widest, brow and jaw narrow" and deciding whether that is you. */
  /* Each glyph is inner SVG rather than a single path, so the six shapes can be
     drawn with whatever primitive states them most plainly — a circle really is
     the clearest way to say "round". An earlier version drew all six as similar
     tapered paths and they were indistinguishable at this size, which defeats
     the point: the reason to show a diagram at all is that people cannot name
     their own face shape from a sentence. Proportions are exaggerated on
     purpose. */
  var FACE_GLYPH = {
    oval:    '<ellipse cx="24" cy="30" rx="14" ry="21"/>',
    round:   '<circle cx="24" cy="30" r="19"/>',
    square:  '<rect x="7" y="9" width="34" height="42" rx="6"/>',
    heart:   '<path d="M7 11h34v11c0 13-7 21-17 33C14 43 7 35 7 22V11Z"/>',
    long:    '<ellipse cx="24" cy="30" rx="9" ry="27"/>',
    diamond: '<path d="M24 4 41 30 24 56 7 30Z"/>'
  };

  /* --------------------------------------------------------------- questions */

  var QUESTIONS = [
    {
      /* Straight to the shop's own men/women collections, and read as the shop
         means them. 121 frames sit in both and six sit in neither: for those
         this is a preference and nothing is unreachable. But 105 frames sit in
         exactly one, and that is a decision somebody made at merchandising
         time, not missing data. Scoring it softly let Helen — a cat-eye filed
         in women's and nowhere else — come fourth on a men's fitting, because
         three of the other four answers matched and a nine-point preference
         cannot outweigh a stated face match. So a frame the shop filed under
         the other gender alone is gated out in rank(); see genderExcluded. */
      id: 'gender',
      q: 'Who is this <em>for</em>?',
      hint: 'Pick “not relevant” and the whole room is in play.',
      options: [
        { v: 'women', l: 'Her',               s: 'The women’s range leads',              score: { women: 6 } },
        { v: 'men',   l: 'Him',               s: 'The men’s range leads',                score: { men: 6 } },
        { v: 'any',   l: 'Not relevant',      s: 'Taste decides. It usually does', score: {} }
      ],
      apply: function (a, v) { a.gender = v; }
    },
    {
      /* The aesthetic — asked by showing, not by naming.

         This was a list of five labelled options with a small drawn mark
         beside each, and that tested badly: naming your own taste is a hard
         question, and anybody who does not recognise "Maximalist" picks
         whichever label sounds least embarrassing.

         It then became a deck of five unlabelled cards you swiped through,
         which answered that but introduced a second interaction into a quiz
         that is otherwise five taps. It is a question again.

         What it keeps is the picture. Each option carries a small collage of
         three frames that are genuinely in stock from that aesthetic, so the
         choice can be made by looking — a half-second judgement everyone can
         make accurately — with the label there for anyone who wants it. The
         collage is built at runtime from the live product index, so an option
         can never show a frame the shop cannot sell. */
      id: 'persona',
      q: 'Pick your <em>villain</em>.',
      hint: 'Go on the picture, not the name. This decides where your first four come from.',
      figures: 'collage',
      options: PERSONAS.map(function (p) {
        return { v: p.v, l: p.l, s: p.s, score: p.score, shelf: p.lead };
      }),
      apply: function (a, v) { a.persona = v; }
    },
    {
      /* Asked outright, because the roundabout version was worse.

         It used to ask how sunglasses currently sit on your nose — slide down,
         press on the temples — on the theory that nobody knows their own frame
         width. But everybody knows whether their face is small, medium or
         large, nobody enjoys being asked about their nose, and the indirect
         version made the customer do arithmetic to answer a question they
         already knew the answer to.

         Three options, not four. The old "they look small on me" was a fourth
         size that really meant a taste for big frames, and that is what the
         Maximalist persona is for. */
      id: 'size',
      q: 'Your face. <em>Honestly</em>.',
      hint: 'Across the cheekbones, not top to bottom. No one is watching.',
      figures: 'size',
      options: [
        { v: 'small',  l: 'Small',  s: 'Narrow. Most frames wear you',  score: { small: 10, medium: 2, large: -6 } },
        { v: 'medium', l: 'Medium', s: 'Standard issue. Most things land',       score: { medium: 10, small: 2, large: 2 } },
        { v: 'large',  l: 'Large',  s: 'Broad. You need the width and you know it',      score: { large: 10, medium: 2, small: -6 } }
      ],
      apply: function (a, v) { a.size = v; }
    },
    {
      /* THE SPIRIT ANIMAL. Pure flavour, and that is the point.

         It replaces a mood question that asked what kind of day you were
         having. That question scored, but barely, and it made the customer
         arbitrate between four synonyms for "dressed up" in the middle of a
         quiz about sunglasses. Nobody enjoyed it.

         This one scores nothing at all. It costs one tap, it is the only
         question with no right answer, and it earns its place by naming you:
         the frame type at the end is persona x animal, so the Old Money
         Mafia's panther and its swan walk away with different titles. */
      id: 'spirit',
      q: 'Your <em>spirit animal</em>. Be honest.',
      hint: 'This changes nothing about the frames. It decides what we call you.',
      options: [
        { v: 'panther',   l: 'Panther',   s: 'Silent, black, already behind you',   score: {} },
        { v: 'swan',      l: 'Swan',      s: 'Serene on top. Paddling like hell',   score: {} },
        { v: 'fox',       l: 'Fox',       s: 'Clever. Occasionally too clever',     score: {} },
        { v: 'greyhound', l: 'Greyhound', s: 'Built for speed. Asleep by nine',     score: {} },
        { v: 'crow',      l: 'Crow',      s: 'Hoards shiny things. No apology',     score: {} }
      ],
      apply: function (a, v) { a.spirit = v; }
    },
    {
      /* THE ONE SHAPE THEY WILL NOT WEAR.

         Every other question asks what someone wants, and people are vague
         about that. They are never vague about what they hate. This asks for
         one shape to keep out of the way, which is a cheap question to answer
         and an unusually reliable signal.

         It subtracts rather than excludes. Fourteen points is enough to push a
         shape down the shelf and out of the ten in most fittings, but a frame
         that is otherwise perfect for the face can still earn its way back,
         and no shelf can be emptied by it.

         None of the four vetoable shapes is a persona's shelf, and that is
         deliberate. "Tiny lenses" was the obvious fifth and it had to go:
         slim oval IS the Retired Supermodel's shelf, so picking her and then
         vetoing it did nothing at all. An option that visibly fails to work
         is worse than one fewer option. */
      id: 'veto',
      q: 'What is <em>unforgivable</em>?',
      hint: 'One shape you will not be seen in. We will keep it out of your way.',
      options: [
        { v: 'riml',  l: 'Rimless anything',  s: 'Glasses should look like glasses', score: { riml: -14 } },
        { v: 'round', l: 'Little round ones', s: 'You are not John Lennon',          score: { round: -14 } },
        { v: 'wrap',  l: 'Wraparound shields', s: 'Not a cyclist. Never will be',    score: { wrap: -14 } },
        { v: 'cate',  l: 'Cat eye',           s: 'Too much, every single time',      score: { cate: -14 } },
        { v: 'none',  l: 'Nothing is',        s: 'Surprise me. I can take it',       score: {} }
      ],
      apply: function (a, v) { a.veto = v; }
    },
    {
      /* LENS TINT.

         Off by default, and that is not timidity — it is what the catalogue
         can currently support. Lens darkness is recorded nowhere: not in the
         collections, not in the variant options (those are frame colour, one
         is literally named "Frame color"), and in only 39 of 271 descriptions,
         38 of which read as strong. Asked today the question would cost a tap
         and move almost nothing, which is exactly why the first tint question
         was removed.

         So the plumbing ships and the question waits. Fill custom.lens_tint on
         the catalogue and switch "Ask about lens tint" on, and it starts
         working immediately. A frame with no value is never excluded by the
         answer — only un-boosted — so the question degrades honestly while the
         data is still going in. */
      id: 'tint',
      q: 'How much are you <em>hiding</em>?',
      hint: 'Only frames with a lens on record will shift. The rest stay in the running.',
      when: function (a, opts) { return !!(opts && opts.askTint); },
      options: [
        { v: 'mild',   l: 'Mild',   s: 'You can still see my eyes',          score: { 'tint-mild': 8 } },
        { v: 'strong', l: 'Strong', s: 'Dark. I am hiding back here',        score: { 'tint-strong': 8 } },
        { v: 'either', l: 'Either', s: 'Fit matters more than the lens',     score: {} }
      ],
      apply: function (a, v) { a.tint = v; }
    },
    {
      /* Last, and deliberately so. The three questions before it are ones
         anybody can answer without thinking — who it is for, how frames sit,
         what it is for — so the quiz is already three-quarters done and the
         stage is already moving by the time it asks the one question people
         hesitate over. It is also the question that pays off visually: the
         silhouette has been abstract the whole way, and this is where it
         becomes their face. */
      id: 'face',
      skip: 'No idea. Ask me something easier',
      q: 'Last one. Which is <em>yours</em>?',
      hint: 'Most people are between two. Pick the closer one and move on.',
      /* Shown as a short numbered method rather than a paragraph. The question
         is only hard because nobody has ever been told how to answer it. */
      guide: [
        'Hair back. Straight at a mirror, or the front camera held level, never above you.',
        'Find the widest part. Forehead, cheekbones or jaw.',
        'Then decide whether the chin points or squares off.'
      ],
      options: [
        { v: 'oval',    l: 'Oval',    s: 'Longer than wide, tapering gently to the chin' },
        { v: 'round',   l: 'Round',   s: 'Full cheeks, soft chin, about as wide as it is long' },
        { v: 'square',  l: 'Square',  s: 'Jaw and forehead near the same width, corners defined' },
        { v: 'heart',   l: 'Heart',   s: 'Widest at the brow, narrowing to a pointed chin' },
        { v: 'long',    l: 'Long',    s: 'Clearly longer than it is wide, forehead to chin' },
        { v: 'diamond', l: 'Diamond', s: 'Cheekbones the widest part, brow and jaw narrower' }
      ],
      apply: function (a, v) { a.face = v; }
    },
    {
      id: 'jaw',
      q: 'Fine. Your <em>jaw</em>, then.',
      hint: 'Same answer, easier question.',
      when: function (a) { return !a.face && a.skippedFace === true; },
      options: [
        { v: 'soft',    l: 'Soft and curved',     s: 'No hard corners anywhere' },
        { v: 'sharp',   l: 'Sharp and angular',   s: 'A jaw you could set a ruler against' },
        { v: 'pointed', l: 'Narrow and pointed',  s: 'Comes to a point at the chin' },
        { v: 'even',    l: 'Even, in proportion', s: 'Nothing especially wide or narrow' }
      ],
      apply: function (a, v) {
        a.face = { soft: 'round', sharp: 'square', pointed: 'heart', even: 'oval' }[v];
        a.faceInferred = true;
      }
    },
  ];

  /* -------------------------------------------------------------- archetypes */

  /* THE NAME.

     Twenty of them: one for every persona crossed with every mood. A name that
     only read off the persona would be the same five results the shop already
     sells, and the customer would know it — the point of asking a second taste
     question is that the answer has to change what comes back.

     Keyed persona:mood. The description is written for the pair, not stitched
     together from two halves, because "THE RAINMAKER. Quiet money. Out late."
     reads like a template and "THE RAINMAKER" with its own line does not. */
  var ARCHETYPES = {
    'oldmoney:panther':     { n: 'THE CONSIGLIERE',      d: 'You do not raise your voice. You have never once had to.' },
    'oldmoney:swan':        { n: 'THE DOWAGER',          d: 'Composed down to the waterline. Below it, a campaign.' },
    'oldmoney:fox':         { n: 'THE FIXER',            d: 'Every family has one. Nobody says the name out loud.' },
    'oldmoney:greyhound':   { n: 'THE DILETTANTE',       d: 'Fast money, slow mornings. Both of them inherited.' },
    'oldmoney:crow':        { n: 'THE COLLECTOR',        d: 'Gold, deeds, grudges. You have kept all three.' },

    'anarchist:panther':    { n: 'THE EXPULSION',        d: 'Y2K metal and a reputation. Both of them earned.' },
    'anarchist:swan':       { n: 'THE PREFECT',          d: 'Immaculate uniform, zero compliance. You pass every inspection.' },
    'anarchist:fox':        { n: 'THE SCHOLARSHIP',      d: 'Sharper than the room and far too polite to mention it.' },
    'anarchist:greyhound':  { n: 'THE TRUANT',           d: 'Somewhere you should not be, dressed better than anyone there.' },
    'anarchist:crow':       { n: 'THE ARCHIVIST',        d: 'You own things that were cool before you were born.' },

    'supermodel:panther':   { n: 'THE COMEBACK',         d: 'Thin frames, straight back. The industry calls. You let it ring.' },
    'supermodel:swan':      { n: 'THE OFF DUTY',         d: 'No makeup, no effort, no notes. It is almost rude.' },
    'supermodel:fox':       { n: 'THE SMALL PRINT',      d: 'You read it once. You have not signed anything bad since.' },
    'supermodel:greyhound': { n: 'THE EARLY RETIREMENT', d: 'Peaked, left, and has never once looked back at it.' },
    'supermodel:crow':      { n: 'THE RELAPSE',          d: 'Said one drink. Said it four hours ago. Still photographs well.' },

    'tyrant:panther':       { n: 'THE OPERATOR',         d: 'You run the room from the edge of it, from behind a shield.' },
    'tyrant:swan':          { n: 'THE ARCHITECT',        d: 'Chrome and a plan. Everyone is working to your schedule.' },
    'tyrant:fox':           { n: 'THE DEFECTOR',         d: 'Dressed for the future, behaving like the weekend.' },
    'tyrant:greyhound':     { n: 'THE COURIER',          d: 'Moves fast, says nothing, arrives before the rest of them.' },
    'tyrant:crow':          { n: 'THE RINGLEADER',       d: 'Wraps, chrome, no daylight. You decide when it ends.' },

    'eurosummer:panther':   { n: 'THE SHIPPING MAGNATE', d: 'Linen pressed, tint light, somebody else driving the boat.' },
    'eurosummer:swan':      { n: 'THE SABBATICAL',       d: 'Gone a while. Vague about when. Reachable by nobody.' },
    'eurosummer:fox':       { n: 'THE LONG LUNCH',       d: 'Sat down at one. It is now dark. No regrets have been filed.' },
    'eurosummer:greyhound': { n: 'THE AUGUST PROBLEM',   d: 'The reason that terrace still has a story about last summer.' },
    'eurosummer:crow':      { n: 'THE SOUVENIR',         d: 'Came back with a tan and something that was not yours.' },

    'maximalist:panther':   { n: 'THE SPECTACLE',        d: 'Enormous and immaculate. You dress for the room you are entering.' },
    'maximalist:swan':      { n: 'THE SLOW BURN',        d: 'Scale without noise. The frame is loud. Nothing else is.' },
    'maximalist:fox':       { n: 'THE PROVOCATION',      d: 'You wore it to see what would happen. Something did.' },
    'maximalist:greyhound': { n: 'THE NATURAL',          d: 'Oversized, unbothered. It looks thrown on because it was.' },
    'maximalist:crow':      { n: 'THE HEADLINER',        d: 'Brightest thing in every photograph, entirely on purpose.' }
  };

  var DEFAULT_ARCHETYPE = { n: 'THE PURIST', d: 'No taste declared, so we went on bone structure alone. Ruthless, but fair.' };

  /* ------------------------------------------------------ title -> traits */

  /* The shapes that can be fitted to a face. `slim`, `metal`, `uni` and the
     rest describe a frame without saying what shape it is. */
  var FITTABLE = ['rect', 'oval', 'round', 'cate', 'riml', 'wrap', 'ovsz', 'geo', 'avia'];

  /* THE JUDGEMENT CALLS.

     Fifteen frames sit in no shape collection and have no shape word in their
     title, and the shop's own view is that they are genuinely hard to
     categorise. A frame with no shape cannot be fitted to a face, so without
     this table they would never be recommended at all — which is the wrong
     answer for the three deepest-stocked lines in the catalogue.

     Each call below is read off the product's own copy: lens and frame
     dimensions where the description gives them, the silhouette where it
     describes one. The reasoning is written next to each so it can be argued
     with. Three are marked LOW CONFIDENCE — no dimensions, no descriptive copy,
     and the product photography is not reachable from here.

     This is a fallback, not an override: file the frame into a shape
     collection in Shopify and the collection wins, and the row here stops
     doing anything. Keyed on the alias, so it covers every colourway. */
  var JUDGED = {
    /* lens 53 x 38 on a 145 frame, 32 g, "sleek cutline" — a slim soft
       rectangle with a cut brow line, not a big frame. */
    'CONTOUR':          ['rect', 'slim'],
    /* LOW CONFIDENCE. No description and no dimensions. Techno, and in the
       small and medium face types but not large, so: a narrow wrap. */
    'TRESOR':           ['wrap', 'slim'],
    /* "a sleek metal frame carved into a bold, elongated silhouette", 59 mm. */
    'ISLA':             ['oval', 'slim'],
    /* "the oversized silhouette and tinted lenses", built for raves. */
    'LIMITED EDITION':  ['ovsz'],
    /* frame 144, lens 68 — the lens is most of the frame. */
    'FLUFF':            ['ovsz'],
    /* lens 53 x 53, and the name is Inflated. Square-round and large. */
    'VOGUE':            ['ovsz', 'round'],
    /* "futuristic sculpted cat-eye silhouette ... sleek wrap design", 156 mm. */
    'VENOM':            ['cate', 'wrap'],
    /* "a chunky frame with tinted lenses". */
    'MARINA':           ['ovsz', 'rect'],
    /* LOW CONFIDENCE. Copy is one line of ad. 80s, vintage, women's. */
    'GRACE':            ['cate'],
    /* lens 71 wide x 39 high — wide and shallow is a wrap, and it is Y2K. */
    'AMBER':            ['wrap', 'ovsz'],
    /* "full-coverage visor silhouette", lens 68 x 45. The title's misspelt
       "Polarsied" is why no title rule catches this one. */
    'MONGUL':           ['wrap', 'ovsz'],
    /* LOW CONFIDENCE. Futuristic / techno / rave, no geometry given. */
    'KATANA':           ['wrap'],
    /* The title says Aviator and nothing else does; there is no aviator
       collection for it to sit in. */
    'AKITA':            ['avia'],
    /* "futuristic wraparound shield silhouette", frame 145, lens height 45. */
    'LEX':              ['wrap']
  };

  /* WHAT A FRAME IS, ACCORDING TO THE SHOP.

     Traits come from collection membership and nothing else. An earlier version
     also read the product title — "Classic" meant vintage, "Gold" meant luxe,
     "Y2k" meant techno — and that was wrong often enough to matter: Offset
     Clubmaster in Black Gold was leading the Daily Luxe shelf on the strength of
     the word Gold, and it is not in Daily Luxe. A word in a product name is a
     guess about merchandising; the collection is the merchandising.

     One documented exception below, and it is a fallback rather than a source:
     JUDGED, for the handful of frames that sit in no shape collection at all. */
  /* Frame width in millimetres, banded against this catalogue's own spread:
     widths run 130-156, with the middle half between 142 and 147. A measured
     width is a fact about the frame; a size collection is somebody's judgement
     about it. Where both exist they mostly agree — 96% on medium — and where
     they disagree the collection still wins, because a person looked at it. */
  function widthBand(mm) {
    if (!mm) return null;
    if (mm <= 141) return 'small';
    if (mm <= 147) return 'medium';
    return 'large';
  }

  function read(p) {
    var traits = Object.create(null);
    var i, c = p.c || [];
    for (i = 0; i < c.length; i++) traits[c[i]] = true;

    /* A stated width fills in the size the shop never filed. It never
       overrules a size collection — only covers for a missing one. */
    if (!traits.small && !traits.medium && !traits.large) {
      var b = widthBand(p.fw);
      if (b) { traits[b] = true; traits.fromWidth = true; }
    }
    if (p.tn) traits['tint-' + p.tn] = true;
    /* Only when the collections did not say what shape it is. */
    var shaped = false;
    for (i = 0; i < FITTABLE.length; i++) if (traits[FITTABLE[i]]) shaped = true;
    if (!shaped) {
      var judged = JUDGED[parseTitle(p.t).alias.toUpperCase()];
      if (judged) {
        for (i = 0; i < judged.length; i++) traits[judged[i]] = true;
        /* Flagged, so the fit it earns from an inferred shape can be discounted
           against a frame whose shape the shop actually stated. Nothing scores
           this trait directly. */
        traits.judged = true;
      }
    }
    return traits;
  }

  /* ------------------------------------------------- proven performers */

  /* Pool the performance signals across every colourway of a line before
     scoring any of them.

     Without this a line split one product per colour is structurally punished:
     its stock and its reviews are divided four ways, and whichever colour wins
     the dedupe then represents the whole line carrying only its own share —
     while a line that keeps its colours as variants presents its full depth in
     a single row. Serendipity 2.0 (four colourways, 582 units between them)
     ranked below Serendipity 1.0 (one row, 23 units) for exactly this reason,
     despite outselling it four to one.

     Depth is summed, review counts are summed, and the rating is the
     count-weighted mean — so a line reads as what it actually is. */
  function poolLines(products) {
    var pool = Object.create(null), i, k;
    for (i = 0; i < products.length; i++) {
      var p = products[i];
      var key = parseTitle(p.t).alias.toUpperCase();
      var g = pool[key] || (pool[key] = { iv: 0, rc: 0, weighted: 0, rt: 0, qr: null, qrn: 0, sv: 0 });
      g.iv += p.iv || 0;
      g.sv += p.sv || 0;
      g.rc += p.rc || 0;
      g.weighted += (p.rt || 0) * (p.rc || 0);
      if (p.qr != null && isFinite(Number(p.qr))) {
        g.qr = (g.qr || 0) + Number(p.qr);
        g.qrn++;
      }
    }
    for (k in pool) {
      if (pool[k].rc) pool[k].rt = pool[k].weighted / pool[k].rc;
      /* A line's learned score is the mean of its colourways, not their sum —
         a line split six ways should not out-earn one sold as a single product. */
      if (pool[k].qrn) pool[k].qr = pool[k].qr / pool[k].qrn;
    }
    return pool;
  }

  /* rank() runs on every hover preview, so pooling is memoised against the
     product array it was built from. */
  var poolCacheKey = null, poolCacheValue = null;
  function linesOf(products) {
    if (poolCacheKey === products && poolCacheValue) return poolCacheValue;
    poolCacheKey = products;
    poolCacheValue = poolLines(products);
    return poolCacheValue;
  }

  /* What the shop already knows about a frame, from two live sources: what
     customers said about it, and how deep it is stocked. Deep stock is the
     signal to push — the line was bought into, it will not sell out under the
     customer mid-fitting, and it is the range the shop stands behind.
     Deliberately bounded so it ranks well-fitting frames against each other
     rather than overruling the fit. */
  /* Performance is deliberately small, and this is the whole point of it.

     It is face-independent — a deep, well-reviewed line earns the same credit
     against every face shape — so if it is allowed to grow it stops being a
     tiebreaker and becomes a thumb on the scale that lifts one product onto
     faces it does not suit. That is exactly what happened when this was worth
     up to 13 points: one frame led a third of all fittings.

     Capped at roughly 6 combined, it can reorder frames that already suit the
     face and can never overturn the fit itself. */
  /* What the quiz has learned, written back into each product's
     custom.quiz_rank metafield from Shopify's own attribution of the clicks and
     orders this quiz produced. Normalised to roughly -2..+5 so a proven
     performer rises without ever overturning the fit, and so a frame with no
     history yet is simply un-boosted rather than buried. */
  function learned(line, use) {
    if (!use || line.qr == null) return 0;
    var q = Number(line.qr);
    if (!isFinite(q)) return 0;
    return Math.max(-2, Math.min(5, q));
  }

  function performance(line) {
    var s = 0;

    /* What actually sold, over ninety days, pooled across the line's
       colourways. Stock depth below is a proxy for this — what the shop bought
       into — and where the real number exists it should lead rather than
       follow. Log-scaled and capped, like everything else here, so a runaway
       bestseller reorders frames that already suit the face and never drags one
       onto a face it does not. */
    if (line.sv > 0) s += Math.min(Math.log(line.sv) / Math.LN10, 2.7) * 1.4;

    /* Reviews. Credit scales with how many people actually said it, saturating
       at 40, so a single five-star review cannot outrank a line with eighty.
       Below 3.5 stars a frame is pushed down, not merely un-boosted. */
    if (line.rt) {
      var confidence = Math.min(line.rc || 0, 40) / 40;
      s += (line.rt - 3.5) * 2 * confidence;
    }

    /* Stock depth, on a log curve — the step from 10 units to 100 matters far
       more than 800 to 900 — and centred at ten so it cuts both ways. A line
       down to its last unit is marked down, not merely left unrewarded: it is
       about to be unavailable, and recommending it wastes the fitting. */
    if (line.iv > 0) {
      s += (Math.min(Math.log(line.iv) / Math.LN10, 3) - 1) * 2;
      /* Under a dozen units the log curve is far too gentle to matter — a line
         with nine pairs left scored the same as one with fifty — so scarcity
         gets its own ramp, steepening as the line runs out. Deliberately
         one-sided: the credit for deep stock stays capped at +4 so it can never
         lift a frame onto a face it does not suit, while the penalty for a line
         about to disappear is allowed to bite. Recommending the last three
         pairs of something wastes the fitting. */
      if (line.iv < 12) s -= (12 - line.iv) * 0.35;
    } else s -= 2;

    return s;
  }

  /* `[ Apollo ] Rectangular Unisex Sunglasses : Black` -> parts. The house
     naming convention is load-bearing: the alias is how we stop four colourways
     of one frame from filling the whole result. */
  function parseTitle(t) {
    var m = String(t).match(/^\s*\[\s*([^\]]+?)\s*\]\s*(.*)$/);
    var alias = m ? m[1] : String(t);
    var rest = m ? m[2] : '';
    var colour = '';
    var bits = rest.split(/\s+:\s+/);
    if (bits.length > 1) { colour = bits.pop().trim(); rest = bits.join(' : '); }
    rest = rest.replace(/\s*sunglasses\s*$/i, '').replace(/\s*glasses\s*$/i, '').trim();
    return { alias: alias, desc: rest, colour: colour };
  }

  /* -------------------------------------------------------------- scoring */

  /* WHOSE FRAME IS IT.

     The shop files most frames in both men's and women's, a few in neither,
     and about a hundred in exactly one. Only that last case is a statement,
     and when it is made it is made deliberately: a cat-eye in women's and
     nowhere else is not waiting to be read as unisex. So:

       in both, or in neither   -> no statement, always eligible
       in the other one only    -> excluded
       'doesn't matter'         -> nothing is excluded

     This is the one hard gender filter in the file. The +6 preference in the
     gender question still does the ranking work among eligible frames, so a
     frame in both ranks under one filed for the gender asked for. */
  function genderExcluded(traits, gender) {
    if (gender !== 'men' && gender !== 'women') return false;
    var other = gender === 'men' ? 'women' : 'men';
    return traits[other] === true && traits[gender] !== true;
  }

  function rank(products, answers, opts) {
    var face = answers.face || 'oval';
    var fitTable = FIT[face] || FIT.oval;
    var wanted = Object.create(null);   /* trait -> points, from the answers */
    var required = null;                /* hard filter, if an answer sets one */

    QUESTIONS.forEach(function (q) {
      var v = answers[q.id];
      if (!v) return;
      var opt = null;
      for (var i = 0; i < q.options.length; i++) if (q.options[i].v === v) opt = q.options[i];
      if (!opt) return;
      if (opt.require) required = opt.require;
      var sc = opt.score || {};
      for (var k in sc) wanted[k] = (wanted[k] || 0) + sc[k];
    });

    /* The shelf the customer asked for by name. It is the one trait allowed
       through the fit gate below, because an explicit request outranks a soft
       optical preference: someone who says "sport" and has a square face wants
       polarised wraps, ranked worst-fit-last, not a shelf of round luxe frames
       because every sports frame in stock is a wrap and a square face reads
       wraps as a mild negative. */
    var shelf = (personaFor(answers.persona) || {}).lead || null;

    /* Pooled over every product, including sold-out colourways: a line's depth
       is the line's depth regardless of which colours are showing today. */
    var lines = linesOf(products);

    var scored = [], neutral = [];
    for (var i = 0; i < products.length; i++) {
      var p = products[i];
      if (opts.hideOOS && !p.a) continue;
      var traits = read(p);
      if (required && !traits[required]) continue;
      if (genderExcluded(traits, answers.gender)) continue;
      /* A frame that is in none of the three face-size collections has no
         stated width, and the shop's instruction is not to recommend it. The
         soft penalties below still decide between a large frame and a small
         one; this only excludes the frames that claim no size at all. */
      if (!traits.small && !traits.medium && !traits.large) continue;
      var onShelf = shelf !== null && traits[shelf] === true;
      var line = lines[parseTitle(p.t).alias.toUpperCase()] || { iv: p.iv || 0, rc: p.rc || 0, rt: p.rt || 0 };

      /* 1. fit — how the frame shape reads against this face.

         Summed with diminishing returns, because the shape traits are
         correlated rather than independent: a frame that is oversized AND
         wraparound AND round is one shape described three ways, not three
         separate merits. Straight addition triple-counted it and produced a
         winner that nothing else could reach — the strongest trait counts in
         full, each additional one at half. Penalties are not discounted; a
         frame wrong for the face should stay wrong. */
      var fitScore = 0, best = 0, penalty = 0, k, v;
      for (k in fitTable) {
        if (!traits[k]) continue;
        v = fitTable[k];
        if (v < 0) { penalty += v; continue; }
        fitScore += v;
        if (v > best) best = v;
      }
      fitScore = best + (fitScore - best) * 0.5 + penalty;

      /* WHAT THE PRODUCT COPY SAYS.

         Fifty-seven frames state, in their own description, which face shapes
         they suit — "Suits: Round, oval and heart-shaped faces, where the
         angled edges add a little sharpness to soft features." That sentence
         was written by someone holding the frame. It beats anything this file
         can infer from which collection the frame sits in, so where it exists
         it decides: a match is worth more than the best shape trait can score,
         and a frame whose copy lists three faces and omits this one is not
         being recommended for this face. */
      if (p.fc && p.fc.length) {
        fitScore = p.fc.indexOf(face) > -1 ? 6 : -6;
        traits.stated = true;
      }

      /* A shape read off a product description is a good guess, not a fact.
         Discounting it keeps these frames reachable — which is the whole point
         of the table — while letting any frame whose shape the shop stated
         outrank them at equal everything else. */
      if (traits.judged) fitScore *= 0.8;

      /* A frame must positively suit the face to be recommended at all.

         Excluding only negative fit was not enough: a frame carrying opposing
         shape traits nets out to zero — Serendipity 2.0 is both rimless and
         rectangular, which cancels on a square face and on a long one — and a
         neutral frame still collected taste, performance and curation points
         and won faces it had no business on. Zero is not a recommendation, so
         zero is excluded too. */
      if (fitScore < 0 && !onShelf) continue;

      var score = fitScore * FIT_WEIGHT;
      /* 2. taste and use — what they told us they want */
      for (k in wanted) if (traits[k]) score += wanted[k];
      /* 3. proven performers — a bounded tiebreaker between frames that
            already suit the face */
      score += performance(line);
      score += learned(line, opts.useLearned);
      /* 4. in stock and shippable today, which beats a marginally better fit
            the customer cannot buy */
      if (p.a) score += 3;

      var row = { p: p, score: score, traits: traits, meta: parseTitle(p.t), line: line };
      /* A frame from the shelf they named belongs on the shelf they named,
         even at neutral or negative fit — the penalty is already in its score,
         so it sorts below the ones that also suit the face. */
      if (fitScore > 0 || onShelf) scored.push(row); else neutral.push(row);
    }

    var order = function (a, b) {
      return b.score - a.score
          /* Colourways of one line now tie on score, since performance is
             pooled across them. Break that tie on the colour's own stock depth
             so the shelf shows the one actually in depth — otherwise the
             representative fell to alphabetical order and Serendipity 2.0 was
             fronted by its 8-unit Black instead of its 308-unit Clear. */
          || (b.p.iv || 0) - (a.p.iv || 0)
          || a.p.p - b.p.p
          || a.p.h.localeCompare(b.p.h);
    };
    /* Collapse colourways: one row per alias, with a count so the customer
       still learns the other colours exist. */
    var byAlias = Object.create(null);
    function collapse(rows, into) {
      rows.sort(order);
      for (var j = 0; j < rows.length; j++) {
        var key = rows[j].meta.alias.toUpperCase();
        if (byAlias[key]) { byAlias[key].ways++; continue; }
        rows[j].ways = 1;
        byAlias[key] = rows[j];
        into.push(rows[j]);
      }
      return into;
    }

    var out = collapse(scored, []);

    /* Top up only if the shelf would otherwise come up short — which is judged
       on distinct frames, after colourways collapse. Counting raw rows was the
       bug: eight rows of three lines read as a full shelf and the top-up never
       fired, leaving three frames for anyone wanting sports on a square, heart
       or diamond face. Neutral-fit frames land after every frame that
       positively suits the face, never among them. */
    var target = opts.results || NEUTRAL_FALLBACK_AT;
    if (out.length < target) collapse(neutral, out);

    return out;
  }

  /* How the shelf reads back to the customer, per shelf they could have named. */
  var SHELF_LABEL = {
    luxe: 'The Old Money Mafia', vint: 'The Private School Anarchist',
    oval: 'The Retired Supermodel', tech: 'The Techno Tyrant',
    summer: 'The Euro Summer Enthusiast', ovsz: 'The Maximalist'
  };

  /* THE SHELF, IN TWO HALVES.

     A ranked list of ten reads as ten answers to the same question, and it is
     not: past the first few, the aesthetic runs out and the list starts filling
     with frames that fit the face but are nothing like what was asked for. A
     round luxe frame appearing fourth on a futuristic fitting looks like the
     quiz misheard.

     So the shelf is split. The first four are the answer: they fit the face AND
     carry the aesthetic that was asked for. The rest are offered as what they
     are — frames that fit this face just as well, in a different mood, in case
     the mood is negotiable. Nothing is hidden; it is labelled.

     When the customer named no aesthetic there is nothing to differ from, so
     the second half is spread across the shelves instead — one per aesthetic
     before any shelf gets a second — which turns it into a tour of the range. */
  function splitShelf(results, count, persona, answers) {
    var primaryCount = Math.min(4, count);
    /* The persona names the shelf; the shelf is a collection trait. */
    var shelf = (personaFor(persona) || {}).lead || null;
    var i, j;

    /* A small stable number derived from the fitting, used to rotate which
       frame represents each aesthetic in the second half. Same answers, same
       number, same shelf. */
    var seed = 0, key = JSON.stringify(answers || {}) + '|' + persona;
    for (i = 0; i < key.length; i++) seed = (seed * 31 + key.charCodeAt(i)) % 100003;

    /* First half: the answer to the question they asked. */
    var primary = [], rest = [];
    if (shelf) {
      for (i = 0; i < results.length; i++) {
        if (results[i].traits[shelf] && primary.length < primaryCount) primary.push(results[i]);
        else rest.push(results[i]);
      }
      /* Not enough on the named shelf — Techno has twenty frames and some face
         shapes rule half of them out. Top up from the best of the rest rather
         than showing a short one, and let the divider copy soften to match. */
      while (primary.length < primaryCount && rest.length) primary.push(rest.shift());
    } else {
      primary = results.slice(0, primaryCount);
      rest = results.slice(primaryCount);
    }

    /* Second half: deliberately NOT the shelf they named, even when that shelf
       has more to give. Four techno frames answer a techno question; the fifth
       through tenth techno frame is just a longer list of the same idea. The
       six that follow are there to catch the customer whose mind is not quite
       made up, so they have to be something else — and spread one per aesthetic
       before any aesthetic gets a second, so the six are a tour of the range
       rather than six of whatever ranked next. */
    var wantAlt = count - primary.length;
    var offShelf = [], onShelf = [];
    for (i = 0; i < rest.length; i++) {
      if (shelf && rest[i].traits[shelf]) onShelf.push(rest[i]);
      else offShelf.push(rest[i]);
    }

    /* Group the off-shelf frames by which aesthetic they belong to, so one can
       be taken from each. */
    var groups = Object.create(null), order = [], spare = [], tag;
    for (i = 0; i < offShelf.length; i++) {
      tag = null;
      for (j = 0; j < SHELVES.length; j++) if (offShelf[i].traits[SHELVES[j]]) { tag = SHELVES[j]; break; }
      if (!tag) { spare.push(offShelf[i]); continue; }
      if (!groups[tag]) { groups[tag] = []; order.push(tag); }
      groups[tag].push(offShelf[i]);
    }

    /* Take the group's representative at a rotating offset rather than always
       its best frame.

       Always taking the best made one frame the face of a whole aesthetic:
       Sterling is the strongest frame in Daily Luxe, so it took the luxe slot
       on every shelf that was not High Finance — 583 of 1,440 fittings, on top
       of the 430 where it legitimately led. It was on seven shelves in ten,
       which is the opposite of a result that feels written about you.

       The offset is derived from the answers, so a given fitting always returns
       the same shelf — this is a rotation, not randomness, and retaking the
       quiz with the same answers gives the same ten — while different fittings
       see different faces of the same aesthetic. Limited to the top three of
       each group so the rotation never reaches down into frames that do not
       deserve the slot. */
    var spread = [];
    for (i = 0; i < order.length; i++) {
      var g = groups[order[i]];
      var pick = g.length > 1 ? seed % Math.min(3, g.length) : 0;
      spread.push(g[pick]);
      for (j = 0; j < g.length; j++) if (j !== pick) spare.push(g[j]);
    }
    spread.sort(function (a, b) { return b.score - a.score; });
    spare.sort(function (a, b) { return b.score - a.score; });
    var alternates = spread.concat(spare).slice(0, wantAlt);

    /* Only if the catalogue genuinely cannot fill six other aesthetics. */
    var mixed = false;
    if (alternates.length < wantAlt && onShelf.length) {
      mixed = true;
      alternates = alternates.concat(onShelf.slice(0, wantAlt - alternates.length));
    }

    /* The divider promises a change of aesthetic, so it may only say so when
       the first half really is all on the named shelf and the second half
       really is all off it. */
    var pure = !!shelf && !mixed;
    if (shelf) for (i = 0; i < primary.length; i++) if (!primary[i].traits[shelf]) pure = false;

    return { primary: primary, alternates: alternates, shelf: shelf, pure: pure };
  }

  function archetypeFor(answers) {
    return ARCHETYPES[answers.persona + ':' + answers.spirit] || DEFAULT_ARCHETYPE;
  }

  /* Which drawn frame best represents the recommendation so far. */
  function frameFor(answers, top) {
    if (top && top.length) {
      for (var i = 0; i < FRAME_FOR.length; i++) if (top[0].traits[FRAME_FOR[i]]) return FRAME_FOR[i];
    }
    var face = answers.face;
    if (!face) return 'rect';
    var t = FIT[face] || FIT.oval, best = 'rect', bestV = -Infinity;
    for (var k in t) {
      if (FRAME_FOR.indexOf(k) === -1) continue;
      if (t[k] > bestV) { bestV = t[k]; best = k; }
    }
    return best;
  }

  /* ------------------------------------------------------------------ view
   *
   * PS-004 "PAPER". The interface was a dark full-bleed theatre with a drawn
   * silhouette behind very large type. It was replaced wholesale, because it
   * was arguing with the shop it lives in: projectshades.com is white, and
   * every product photograph in the catalogue is already a cut-out on white.
   * The quiz now works the way the catalogue does — things float on paper,
   * type stays small and centred, and the frames do the talking.
   *
   * Three set pieces carry it:
   *
   *   the strip   a slow reel of real frames idling under the opening line
   *   the collage three in-stock frames on each aesthetic option
   *   the reel    the same reel, spun fast and stopped on your match
   *
   * All three are built at runtime from the live product index, so the room
   * is furnished with frames that are genuinely in stock this morning.
   */

  /* The only colour in the design, spent in one place: the five words under
     your frame type. Picked to sit on white at 12.5px without vibrating. */
  var TRAIT_HUES = ['#b4453a', '#1f5fa8', '#3f7d3a', '#7a4ba8', '#a8622a'];

  var TRAIT_WORDS = {
    persona: {
      oldmoney:   ['inherited', 'unbothered'],
      anarchist:  ['archival', 'badly behaved'],
      supermodel: ['thin', 'off-duty'],
      tyrant:     ['chromed', 'after dark'],
      eurosummer: ['sun-bleached', 'seaworthy'],
      maximalist: ['enormous', 'colour-forward']
    },
    spirit: { panther: 'silent', swan: 'composed', fox: 'clever', greyhound: 'quick', crow: 'magpie' },
    size: { small: 'narrow fit', medium: 'true fit', large: 'wide fit' }
  };

  function traitsFor(a) {
    var out = (TRAIT_WORDS.persona[a.persona] || []).slice(0);
    if (TRAIT_WORDS.spirit[a.spirit]) out.push(TRAIT_WORDS.spirit[a.spirit]);
    if (TRAIT_WORDS.size[a.size]) out.push(TRAIT_WORDS.size[a.size]);
    if (a.face) out.push((FACE_LABEL[a.face] || a.face).toLowerCase());
    return out.slice(0, 5);
  }

  /* Headings carry one italic serif word, written as <em> in the theme
     settings. Questions come from this file, so they carry it as markup too —
     and everything else that reaches innerHTML is escaped on the way in. */
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function emph(s) {
    return esc(s).replace(/&lt;em&gt;/g, '<em>').replace(/&lt;\/em&gt;/g, '</em>');
  }

  /* --------------------------------------------------------------- the quiz */

  function Quiz(root) {
    this.root = root;
    this.answers = {};
    this.order = [];
    this.asked = [];
    this.at = 0;
    this.products = [];
    this.count = parseInt(root.dataset.results, 10) || 10;
    this.askTint = root.dataset.askTint === 'true';
    this.hideOOS = root.dataset.hideOos === 'true';
    this.persist = root.dataset.persist === 'true';
    this.themeCards = root.dataset.themeCards === 'true';
    this.useLearned = root.dataset.useLearned !== 'false';
    this.utmCampaign = root.dataset.utmCampaign || 'fitting-room';
    this.collectPhone = root.dataset.collectPhone === 'true';
    this.phoneRequired = root.dataset.phoneRequired === 'true';
    this.leadEndpoint = root.dataset.leadEndpoint || '/contact';
    this.dialCode = root.dataset.dialCode || '+91';
    this.cardSection = root.dataset.cardSection || 'shades-quiz-card';
    this.key = 'psq:' + (root.dataset.uid || 'x');
    this.reduced = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

    var tag = root.querySelector('[data-psq-products]');
    if (tag) { try { this.products = JSON.parse(tag.textContent) || []; } catch (e) { this.products = []; } }

    var q = function (sel) { return root.querySelector(sel); };
    this.el = {
      screens: root.querySelectorAll('[data-screen]'),
      back: q('[data-psq-back]'),
      question: q('[data-psq-question]'),
      hint: q('[data-psq-hint]'),
      thread: q('[data-psq-thread]'),
      options: q('[data-psq-options]'),
      skip: q('[data-psq-skip]'),
      guide: q('[data-psq-guide]'),
      guideToggle: q('[data-psq-guide-toggle]'),

      deck: q('[data-psq-deck]'),
      deckThread: q('[data-psq-deck-thread]'),

      strip: q('[data-psq-strip-track]'),
      ambient: q('[data-psq-ambient]'),
      stat: q('[data-psq-stat]'),
      resume: q('[data-psq-resume]'),

      reel: q('[data-psq-reel-track]'),
      afterReel: q('[data-psq-after-reel]'),
      archetype: q('[data-psq-archetype]'),
      archetypeSub: q('[data-psq-archetype-sub]'),
      traits: q('[data-psq-traits]'),
      match: q('[data-psq-match]'),
      revealQ: q('[data-psq-reveal-q]'),
      revealSub: q('[data-psq-reveal-sub]'),

      phone: q('[data-psq-phone]'),
      consent: q('[data-psq-consent]'),
      phoneErr: q('[data-psq-phone-error]'),
      phoneSkip: q('[data-psq-phone-skip]'),

      shelf: q('[data-psq-shelf]'),
      dividerPrimary: q('[data-psq-divider-primary]'),
      grid: q('[data-psq-grid]'),
      empty: q('[data-psq-empty]')
    };

    this.bind();
    this.stat();
    this.furnish();
    this.offerResume();
  }

  Quiz.prototype.bind = function () {
    var self = this;
    var on = function (sel, ev, fn) {
      var n = self.root.querySelector(sel);
      if (n) n.addEventListener(ev, fn);
      return n;
    };

    on('[data-psq-start]', 'click', function () { self.start(); });
    on('[data-psq-back]', 'click', function () { self.back(); });
    on('[data-psq-skip]', 'click', function () { self.answer(null); });
    on('[data-psq-phone-send]', 'click', function () { self.submitPhone(); });
    on('[data-psq-phone-skip]', 'click', function () { self.finish(); });
    on('[data-psq-retake]', 'click', function () { self.reset(); });
    on('[data-psq-restore]', 'click', function () {
      var saved = self.load();
      if (saved) { self.answers = saved; self.finish(true); }
    });
    var share = on('[data-psq-share]', 'click', function () { self.share(share); });

    if (this.el.guideToggle) {
      this.el.guideToggle.addEventListener('click', function () {
        var open = !self.el.guide.hidden;
        self.el.guide.hidden = open;
        self.el.guideToggle.textContent = open ? self.guideLabel : 'Hide';
        self.el.guideToggle.setAttribute('aria-expanded', String(!open));
      });
    }

    if (this.el.phone) this.el.phone.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); self.submitPhone(); }
    });

    /* Arrow keys walk the options; Enter and Space pick. Standard radiogroup. */
    this.el.options.addEventListener('keydown', function (e) {
      var items = Array.prototype.slice.call(self.el.options.querySelectorAll('[role="radio"]'));
      var i = items.indexOf(document.activeElement);
      if (i === -1) return;
      var next = -1;
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') next = (i + 1) % items.length;
      if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') next = (i - 1 + items.length) % items.length;
      if (next > -1) { e.preventDefault(); items[next].focus(); }
    });
  };

  Quiz.prototype.emit = function (name, detail) {
    this.root.dispatchEvent(new CustomEvent('psq:' + name, { detail: detail, bubbles: true }));
    if (window.dataLayer && window.dataLayer.push) {
      window.dataLayer.push(Object.assign({ event: 'psq_' + name }, detail || {}));
    }
  };

  Quiz.prototype.opts = function () { return { askTint: this.askTint }; };

  Quiz.prototype.plan = function () {
    var self = this;
    this.order = QUESTIONS.filter(function (q) {
      /* A question already shown stays in the plan even if its condition no
         longer holds — answering the jaw question sets the face, which would
         otherwise drop the jaw question out from under the cursor. Position is
         identity, not index. */
      if (self.asked.indexOf(q.id) > -1) return true;
      return !q.when || q.when(self.answers, self.opts());
    });
  };

  Quiz.prototype.stat = function () {
    if (!this.el.stat) return;
    var lines = Object.create(null), n = 0, i;
    for (i = 0; i < this.products.length; i++) {
      var p = this.products[i];
      if (!p.a) continue;
      var key = parseTitle(p.t).alias.toUpperCase();
      if (lines[key]) continue;
      lines[key] = true;
      n++;
    }
    if (n < 2) return;
    this.el.stat.textContent = this.el.stat.dataset.template.replace('[count]', n);
    this.el.stat.hidden = false;
  };

  /* ------------------------------------------------------- picking frames */

  /* One frame per line, in stock, best first. The deck, the strip, the reel
     and the drifting cut-outs all draw from this, so none of them can show a
     frame the shop cannot sell. */
  Quiz.prototype.pool = function (trait, n, taken) {
    var lines = linesOf(this.products);
    var seen = Object.create(null), out = [];
    for (var i = 0; i < this.products.length; i++) {
      var p = this.products[i];
      if (!p.a || !p.i) continue;
      var alias = parseTitle(p.t).alias.toUpperCase();
      if (seen[alias] || (taken && taken[alias])) continue;
      if (trait) {
        var t = read(p);
        if (!t[trait]) continue;
      }
      seen[alias] = true;
      out.push({ p: p, s: performance(lines[alias] || { iv: p.iv || 0, rc: 0, rt: 0 }) });
    }
    out.sort(function (a, b) { return b.s - a.s; });
    return out.slice(0, n || out.length).map(function (r) { return r.p; });
  };

  /* The box survives a broken image on purpose. The reel lands by arithmetic
     — item n sits at n × pitch — so a box that removed itself when its photo
     404'd would shift every box after it and stop the reel on the wrong frame.
     The image goes; the hole it leaves stays exactly 150px wide. */
  Quiz.prototype.shot = function (p, box) {
    var span = document.createElement('span');
    if (box) span.className = 'psq__box';
    var img = document.createElement('img');
    img.src = p.i;
    img.alt = '';
    img.loading = 'lazy';
    img.decoding = 'async';
    img.addEventListener('error', function () { img.remove(); });
    span.appendChild(img);
    return span;
  };

  /* --------------------------------------------- the strip and the margins */

  Quiz.prototype.furnish = function () {
    var frames = this.pool(null, 26);
    if (!frames.length) return;
    this.strip(frames);
    this.ambient(frames);
  };

  /* The opening image: frames idling past under the headline, slowly, forever.
     Duplicated once so the loop has something to scroll into. */
  Quiz.prototype.strip = function (frames) {
    if (!this.el.strip) return;
    var set = frames.slice(0, 12), i;
    for (i = 0; i < set.length * 2; i++) {
      this.el.strip.appendChild(this.shot(set[i % set.length], true));
    }
    /* The track is anchored at left:50%, so a negative half-set offset puts a
       frame in the middle of the container rather than at its faded edge. */
    var centre = -(this.el.strip.scrollWidth / 4);
    this.el.strip.style.transform = 'translate3d(' + centre + 'px,0,0)';
    if (this.reduced) return;
    var self = this, x = centre, last = 0;
    var step = function (t) {
      if (!self.root.isConnected) return;
      if (last) {
        x -= (t - last) * 0.022;
        var half = self.el.strip.scrollWidth / 2;
        if (half && -x >= half + centre * -1) x += half;
        self.el.strip.style.transform = 'translate3d(' + x + 'px,0,0)';
      }
      last = t;
      self.stripRAF = requestAnimationFrame(step);
    };
    this.stripRAF = requestAnimationFrame(step);
  };

  /* Cut-outs drifting in the white either side of the column. Desktop only —
     the stylesheet hides the container below 1080px, so this costs nothing on a phone. */
  Quiz.prototype.ambient = function (frames) {
    if (!this.el.ambient) return;
    /* Hand-placed so nothing lands behind the reading column: the column is
       centred and at most 420px, so everything here stays outside 30%/70%. */
    var spots = [
      { l: '2%',  t: '12%', w: 150, o: 0.4,  d: 0 },
      { l: '12%', t: '54%', w: 108, o: 0.3,  d: 2.5 },
      { l: '4%',  t: '78%', w: 128, o: 0.26, d: 5 },
      { r: '3%',  t: '18%', w: 140, o: 0.38, d: 1.2 },
      { r: '11%', t: '58%', w: 112, o: 0.3,  d: 3.6 },
      { r: '2%',  t: '82%', w: 132, o: 0.24, d: 6 }
    ];
    for (var i = 0; i < spots.length && i < frames.length; i++) {
      var s = spots[i];
      var d = document.createElement('div');
      d.className = 'psq__drift';
      d.style.cssText = 'width:' + s.w + 'px;top:' + s.t + ';' +
        (s.l ? 'left:' + s.l + ';' : 'right:' + s.r + ';') +
        '--o:' + s.o + ';animation-duration:14s;animation-delay:' + s.d + 's;' +
        'animation-iteration-count:infinite;';
      d.appendChild(this.shot(frames[i]));
      this.el.ambient.appendChild(d);
    }
  };

  /* -------------------------------------------------------------- the flow */

  Quiz.prototype.start = function () {
    this.answers = {};
    this.asked = [];
    this.phoneDone = false;
    this.at = 0;
    this.root.classList.remove('is-result');
    this.plan();
    this.render();
    this.emit('start', {});
  };

  Quiz.prototype.show = function (name) {
    Array.prototype.forEach.call(this.el.screens, function (s) {
      var on = s.dataset.screen === name;
      s.classList.toggle('is-active', on);
      s.hidden = !on;
    });
  };

  Quiz.prototype.progress = function (el) {
    if (!el) return;
    el.style.width = Math.round(100 * this.at / Math.max(this.order.length, 1)) + '%';
  };

  Quiz.prototype.render = function () {
    var self = this;
    this.plan();
    if (this.at >= this.order.length) return this.reveal();

    var q = this.order[this.at];
    if (this.asked.indexOf(q.id) === -1) this.asked.push(q.id);
    this.el.back.hidden = this.at === 0;

    this.show('question');
    this.el.question.innerHTML = emph(q.q);
    this.el.hint.textContent = q.hint || '';
    this.progress(this.el.thread);

    /* The face-shape method, folded away so it never crowds the choices. */
    if (this.el.guide) {
      this.el.guide.innerHTML = '';
      if (q.guide) {
        q.guide.forEach(function (step) {
          var li = document.createElement('li');
          li.textContent = step;
          self.el.guide.appendChild(li);
        });
      }
      this.el.guide.hidden = true;
      this.guideLabel = 'How do I tell?';
      if (this.el.guideToggle) {
        this.el.guideToggle.hidden = !q.guide;
        this.el.guideToggle.textContent = this.guideLabel;
        this.el.guideToggle.setAttribute('aria-expanded', 'false');
      }
    }

    this.el.skip.hidden = !q.skip;
    if (q.skip) this.el.skip.textContent = q.skip;

    this.el.options.innerHTML = '';
    this.el.options.className = 'psq__opts' +
      (q.figures === 'collage' ? ' is-collaged' : (q.figures || q.id === 'face' ? ' is-figured' : ''));
    this.el.options.setAttribute('aria-label', String(q.q).replace(/<[^>]+>/g, ''));
    this.tileTaken = Object.create(null);

    q.options.forEach(function (opt, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'psq__opt' + (self.answers[q.id] === opt.v ? ' is-on' : '');
      b.setAttribute('role', 'radio');
      b.setAttribute('aria-checked', self.answers[q.id] === opt.v ? 'true' : 'false');
      b.tabIndex = i === 0 ? 0 : -1;
      b.style.setProperty('--i', i);

      if (q.id === 'face' || q.figures === 'size') {
        var fig = document.createElement('span');
        fig.className = 'psq__fig';
        fig.innerHTML = '<svg viewBox="' + (q.id === 'face' ? '0 0 48 60' : '0 0 64 60') + '" aria-hidden="true">' +
          ((q.id === 'face' ? FACE_GLYPH : SIZE_GLYPH)[opt.v] || '') + '</svg>';
        b.appendChild(fig);
      } else if (q.figures === 'collage') {
        /* A vibe board if the shop has set one for this aesthetic.

           "Which of these is you" is a question about mood, and three product
           cut-outs are a poor answer to it: they say what is in the collection,
           not what it feels like to wear one. An image says the second thing in
           a glance. Per-aesthetic and optional, so an aesthetic without a board
           keeps its collage rather than showing a hole. */
        var Key = opt.v.charAt(0).toUpperCase() + opt.v.slice(1);
        var w = self.root.dataset['vibeW' + Key];
        var mm = self.root.dataset['vibeM' + Key];
        var g = self.answers.gender;
        /* "Not relevant" alternates down the grid rather than defaulting to
           one side, so the cast reads as mixed instead of as an oversight. */
        var want = g === 'men' ? mm : g === 'women' ? w : (i % 2 ? mm : w);
        var vibe = want || w || mm;
        if (vibe) {
          var board = document.createElement('span');
          board.className = 'psq__tile psq__tile--vibe';
          board.style.setProperty('--i', i);
          var bimg = document.createElement('img');
          bimg.src = vibe;
          bimg.alt = '';
          bimg.loading = i < 2 ? 'eager' : 'lazy';
          bimg.decoding = 'async';
          /* A board that 404s leaves the option working, just without its
             picture — which beats a broken-image icon on a live shop. */
          bimg.addEventListener('error', function () { board.remove(); });
          board.appendChild(bimg);
          b.appendChild(board);

          var vlab = document.createElement('span');
          vlab.className = 'psq__opt-l';
          vlab.textContent = opt.l;
          b.appendChild(vlab);

          b.addEventListener('click', function () { self.answer(opt.v); });
          self.el.options.appendChild(b);
          return;
        }

        /* Three real frames off that aesthetic's own shelf, when there is no
           board. If the shop is too sold out to show any, the option still
           works — it just reads as a label, which is what it used to be.

           Nothing appears on two tiles. Several frames sit in more than one
           aesthetic's collection — Metro Spider is both oversized and techno —
           and seeing the same pair of sunglasses under two different labels
           makes the labels look arbitrary, which is the opposite of what this
           question is for. First shelf to claim a frame keeps it. */
        var shots = self.pool(opt.shelf, 3, self.tileTaken);
        shots.forEach(function (sp) { self.tileTaken[parseTitle(sp.t).alias.toUpperCase()] = true; });
        if (shots.length) {
          var col = document.createElement('span');
          col.className = 'psq__tile';
          shots.forEach(function (sp, n) {
            var cell = document.createElement('span');
            cell.className = 'psq__tile-cell';
            cell.style.setProperty('--n', n);
            cell.appendChild(self.shot(sp));
            col.appendChild(cell);
          });
          b.appendChild(col);
        }
      }

      var l = document.createElement('span');
      l.className = 'psq__opt-l';
      l.textContent = opt.l;
      b.appendChild(l);

      if (opt.s) {
        var sm = document.createElement('span');
        sm.className = 'psq__opt-s';
        sm.textContent = opt.s;
        b.appendChild(sm);
      }

      b.addEventListener('click', function () { self.answer(opt.v); });
      self.el.options.appendChild(b);
    });

    this.el.question.focus();
  };

  /* ------------------------------------------------------------- answering */

  Quiz.prototype.answer = function (v) {
    var q = this.order[this.at];
    if (v === null) {
      if (q.id === 'face') this.answers.skippedFace = true;
    } else {
      this.answers[q.id] = v;
      var opt = null;
      for (var i = 0; i < q.options.length; i++) if (q.options[i].v === v) opt = q.options[i];
      if (opt && q.apply) q.apply(this.answers, v);
      this.emit('answer', { question: q.id, answer: v });
    }
    this.at++;
    this.plan();
    this.render();
  };

  Quiz.prototype.back = function () {
    if (this.at === 0) return;
    this.at--;
    this.asked = this.asked.slice(0, this.at + 1);
    var q = this.order[this.at];
    if (q) {
      delete this.answers[q.id];
      if (q.id === 'face') delete this.answers.skippedFace;
      if (q.id === 'jaw') { delete this.answers.face; delete this.answers.faceInferred; }
    }
    this.render();
  };

  /* --------------------------------------------------------------- the reel
   *
   * The reveal. Frames rush past, slow, and stop with the match in the middle.
   *
   * It replaces a line of text that counted down. A countdown is a promise
   * that something is being worked out; this one shows the working — every
   * frame in the blur is a real frame from the shop, and the one it stops on
   * is the one you are about to be sold. Four seconds, skippable, and gone
   * entirely for anyone who has asked for reduced motion.
   */

  var SPIN_MS = 2600;

  Quiz.prototype.reveal = function () {
    var self = this;
    this.results = rank(this.products, this.answers,
      { hideOOS: this.hideOOS, useLearned: this.useLearned, results: this.count });
    this.shelf = splitShelf(this.results, this.count, this.answers.persona, this.answers);
    var top = this.shelf.primary.concat(this.shelf.alternates);

    /* The shelf is built now and shown when the reel stops. Rendering it up
       front rather than after the spin means the ten are already laid out and
       their images already fetching while the reel is still turning, so they
       arrive complete instead of popping in one at a time. */
    this.renderResult();
    this.show('result');
    this.root.classList.add('is-result');
    this.el.back.hidden = true;

    /* Nothing to spin to. Skip the theatre; the shelf says for itself that it
       came up empty. */
    if (!top.length || !this.el.reel) return this.finish();

    this.el.afterReel.hidden = true;
    this.el.shelf.hidden = true;
    this.root.classList.remove('is-shelf');
    this.el.reel.innerHTML = '';
    this.el.reel.style.transition = 'none';

    /* A run of frames with the winner planted near the end. Drawn from the
       customer's own results so the blur is already their shortlist. */
    var winner = top[0].p;
    var filler = this.pool(null, 40).filter(function (p) { return p.h !== winner.h; });
    var strip = [], i;
    for (i = 0; i < 11; i++) strip.push(filler[i % Math.max(filler.length, 1)] || winner);
    strip.push(winner);
    for (i = 0; i < 3; i++) strip.push(filler[(i + 11) % Math.max(filler.length, 1)] || winner);

    var landAt = 11;
    strip.forEach(function (p) { self.el.reel.appendChild(self.shot(p, true)); });

    /* Where a frame sits is arithmetic, not a measurement that waits on images
       loading — the boxes are a fixed size whether their photo arrives or not.
       But that size is not the same on a phone as on a desktop, so the pitch is
       read off the first two boxes rather than hard-coded here. It used to be
       `W = 150, GAP = 36` in this file and 150px/36px in the stylesheet, which
       meant a narrower box at a mobile breakpoint silently landed the reel on
       the wrong frame. offsetLeft ignores transforms, so the scale on each box
       does not disturb it. */
    var first = this.el.reel.children[0], second = this.el.reel.children[1];
    var W = (first && first.offsetWidth) || 150;
    var pitch = (first && second) ? (second.offsetLeft - first.offsetLeft) : W + 36;
    if (!pitch) pitch = W + 36;
    var offset = function (n) { return -(n * pitch + W / 2); };

    this.el.reel.style.transform = 'translate3d(' + offset(0) + 'px,0,0)';
    var land = function () {
      var hit = self.el.reel.children[landAt];
      if (hit) hit.classList.add('is-landed');
      self.name();
    };

    if (this.reduced) {
      this.el.reel.style.transform = 'translate3d(' + offset(landAt) + 'px,0,0)';
      return land();
    }

    /* Two frames, so the browser has the start position before the end one. */
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        self.el.reel.style.transition = 'transform ' + SPIN_MS + 'ms cubic-bezier(0.12, 0.72, 0.12, 1)';
        self.el.reel.style.transform = 'translate3d(' + offset(landAt) + 'px,0,0)';
      });
    });

    clearTimeout(this.spinT);
    this.spinT = setTimeout(land, SPIN_MS + 120);

    /* Skippable, because a flourish you cannot skip stops being one the second
       time you see it. */
    var skip = function () {
      if (self.el.afterReel.hidden === false) return;
      clearTimeout(self.spinT);
      self.el.reel.style.transition = 'transform 320ms var(--psq-ease, ease-out)';
      self.el.reel.style.transform = 'translate3d(' + offset(landAt) + 'px,0,0)';
      setTimeout(land, 330);
      document.removeEventListener('pointerdown', skip);
      document.removeEventListener('keydown', skip);
    };
    document.addEventListener('pointerdown', skip);
    document.addEventListener('keydown', skip);
  };

  /* What the reel stopped on, named. */
  Quiz.prototype.name = function (quiet) {
    var a = this.answers;
    var arch = archetypeFor(a);
    var face = a.face || 'oval';

    this.el.revealQ.innerHTML = emph('You are');
    this.el.revealSub.textContent = '';
    this.el.archetype.textContent = arch.n;
    this.el.archetypeSub.textContent = arch.d;

    this.el.traits.innerHTML = '';
    traitsFor(a).forEach(function (w, i) {
      var li = document.createElement('li');
      li.style.setProperty('--t', TRAIT_HUES[i % TRAIT_HUES.length]);
      li.textContent = w;
      this.el.traits.appendChild(li);
    }, this);

    /* An honest confidence line rather than a decoration: "strong" only when
       their own answers actually agreed with each other. */
    var sure = 0;
    if (a.face && !a.faceInferred) sure++;
    if (a.persona) sure++;
    if (a.size) sure++;
    this.el.match.textContent = sure >= 3 ? 'No notes' : 'Near enough';

    this.el.afterReel.hidden = false;
    this.el.archetype.focus && this.el.archetype.focus();
    this.emit('reveal', { archetype: arch.n, face: face });

    /* Straight on to the ten. Nobody is asked to press a button to be shown
       the thing they just answered five questions for. */
    if (quiet) return;
    var self = this;
    setTimeout(function () { self.askPhone(); }, self.reduced ? 0 : 520);
  };

  /* ---------------------------------------------------------------- the ask */

  Quiz.prototype.askPhone = function () {
    if (!this.collectPhone || this.phoneDone || this.loadPhone()) return this.finish();
    this.show('lead');
    this.el.back.hidden = true;
    if (this.el.phoneErr) { this.el.phoneErr.hidden = true; this.el.phoneErr.textContent = ''; }
    if (this.el.phoneSkip) this.el.phoneSkip.hidden = this.phoneRequired;
    if (this.el.phone) this.el.phone.focus();
    this.emit('lead_shown', {});
  };

  Quiz.prototype.cleanPhone = function (raw) {
    var digits = String(raw || '').replace(/\D+/g, '');
    if (digits.length < 8 || digits.length > 15) return null;
    return digits;
  };

  Quiz.prototype.submitPhone = function () {
    var self = this;
    var fail = function (msg) {
      if (!self.el.phoneErr) return;
      self.el.phoneErr.textContent = msg;
      self.el.phoneErr.hidden = false;
    };

    var digits = this.cleanPhone(this.el.phone && this.el.phone.value);
    if (!digits) return fail('That does not look like a complete number. Check the digits and try again.');
    if (this.el.consent && !this.el.consent.checked) {
      return fail('Please tick the box so we know it’s alright to message you.');
    }

    var number = (this.dialCode || '') + digits;
    this.savePhone(number);
    this.emit('lead', { phone: number });

    /* Sent, not awaited. A slow or misconfigured endpoint must never stand
       between the customer and the frames they just answered six questions
       for. */
    try {
      var results = (this.results || rank(this.products, this.answers,
          { hideOOS: this.hideOOS, useLearned: this.useLearned, results: this.count }))
        .slice(0, this.count).map(function (r) { return r.meta.alias; }).join(', ');
      var body = 'Fitting Room result. ' +
        'phone: ' + number +
        ' | face: ' + (this.answers.face || 'not given') +
        ' | size: ' + (this.answers.size || '-') +
        ' | styling: ' + (this.answers.gender || '-') +
        ' | aesthetic: ' + (this.answers.persona || '-') +
        ' | spirit: ' + (this.answers.spirit || '-') +
        ' | vetoed: ' + (this.answers.veto || '-') +
        ' | matched: ' + results;

      var fd = new FormData();
      fd.append('form_type', 'contact');
      fd.append('utf8', '✓');
      fd.append('contact[phone]', number);
      fd.append('contact[body]', body);
      fetch(this.leadEndpoint, { method: 'POST', body: fd, headers: { 'X-Requested-With': 'XMLHttpRequest' } })
        .catch(function () { /* the shelf is shown regardless */ });
    } catch (e) { /* same */ }

    this.phoneDone = true;
    this.finish();
  };

  Quiz.prototype.savePhone = function (n) {
    try { localStorage.setItem(this.key + ':phone', n); } catch (e) {}
  };
  Quiz.prototype.loadPhone = function () {
    try { return localStorage.getItem(this.key + ':phone'); } catch (e) { return null; }
  };

  /* -------------------------------------------------------------- the shelf */

  /* Builds the shelf into the DOM without showing it. Split out from finish()
     so the reel can have the ten laid out and their images already fetching
     while it is still turning — they arrive complete rather than popping in
     one card at a time behind the spin. */
  Quiz.prototype.renderResult = function () {
    var a = this.answers;
    if (!this.results) {
      this.results = rank(this.products, a,
        { hideOOS: this.hideOOS, useLearned: this.useLearned, results: this.count });
    }
    if (!this.shelf) this.shelf = splitShelf(this.results, this.count, a.persona, a);
    var shelf = this.shelf;
    var top = shelf.primary.concat(shelf.alternates);

    if (this.el.dividerPrimary) {
      this.el.dividerPrimary.textContent = shelf.alternates.length
        ? 'The four that are yours'
        : 'Your shelf';
      this.el.dividerPrimary.hidden = !top.length;
    }

    this.renderCards(shelf);

    var fb = this.root.dataset.fallback;
    if (!top.length) {
      this.el.empty.hidden = false;
      this.el.empty.innerHTML = 'Nothing in stock is good enough for that combination right now.' +
        (fb ? ' <a href="' + fb + '">See everything</a>, or do it again.' : '');
    } else {
      this.el.empty.hidden = true;
    }
    return top;
  };

  /* The ten arrive. Reached either from the reel landing or, for a restored
     result, straight away — somebody coming back to a shelf they have already
     seen does not need it revealed to them a second time. */
  Quiz.prototype.finish = function (restored) {
    var a = this.answers;
    var top = this.renderResult();
    var arch = archetypeFor(a);

    this.show('result');
    this.el.back.hidden = true;
    this.root.classList.add('is-result');

    /* A restored result skips the reel, so nothing has named it yet. */
    if (this.el.afterReel.hidden) this.name(true);
    this.el.afterReel.hidden = false;
    this.el.shelf.hidden = false;
    /* Widens the column from the reveal\'s reading width to the shelf\'s. */
    this.root.classList.add('is-shelf');

    if (this.persist && !restored) this.save();
    this.emit('complete', {
      face: a.face || 'oval', archetype: arch.n,
      products: top.map(function (r) { return r.p.h; })
    });
  };

  /* Every result link is tagged so Shopify attributes the click, and any order
     that follows, back to this quiz and to the exact answers that produced it.
     That attribution is the whole learning loop. */
  Quiz.prototype.tag = function (url) {
    var a = this.answers;
    var profile = [a.gender || 'any', a.face || 'na', a.size || 'na', a.persona || 'na', a.spirit || 'na'].join('-');
    var q = 'utm_source=fitting-room&utm_medium=quiz' +
            '&utm_campaign=' + encodeURIComponent(this.utmCampaign) +
            '&utm_content=' + encodeURIComponent(profile);
    return url + (url.indexOf('?') > -1 ? '&' : '?') + q;
  };

  /* The line between the two halves of the shelf. It has to say plainly what
     changed, because the whole point of the split is that the second half is
     not pretending to be the first. */
  Quiz.prototype.divider = function (shelf) {
    var el = document.createElement('p');
    el.className = 'psq__divider';
    if (shelf.pure) {
      el.textContent = 'Same face, different mood';
    } else if (shelf.shelf) {
      el.textContent = 'Next best on bone structure';
    } else {
      el.textContent = 'One from every corner';
    }
    return el;
  };

  Quiz.prototype.renderCards = function (shelf) {
    var self = this;
    var top = shelf.primary.concat(shelf.alternates);
    var breakAt = shelf.alternates.length ? shelf.primary.length : -1;
    this.el.grid.innerHTML = '';
    top.forEach(function (r, i) {
      if (i === breakAt) self.el.grid.appendChild(self.divider(shelf));
      var slot = document.createElement('div');
      slot.className = 'psq__card-mini';
      slot.style.setProperty('--i', i);
      slot.appendChild(self.fallbackCard(r, i));
      self.el.grid.appendChild(slot);
      if (self.themeCards) self.loadThemeCard(slot, r);
    });
  };

  /* Section Rendering API: asking for a section against a product URL puts that
     product in scope, which is what lets a storefront-side quiz render a
     server-side product card. */
  Quiz.prototype.loadThemeCard = function (mount, r) {
    var self = this;
    var url = r.p.u + (r.p.u.indexOf('?') > -1 ? '&' : '?') + 'section_id=' + encodeURIComponent(this.cardSection);
    fetch(url, { headers: { 'X-Requested-With': 'XMLHttpRequest' } })
      .then(function (res) { return res.ok ? res.text() : null; })
      .then(function (html) {
        if (!html) return;
        var trimmed = html.trim();
        /* A missing or misnamed section hands back the whole page instead of a
           card. Keep the fallback rather than injecting a document. */
        if (!trimmed || /^<!doctype/i.test(trimmed) || /<html[\s>]/i.test(trimmed)) return;
        var holder = document.createElement('div');
        holder.innerHTML = trimmed;
        if (!holder.querySelector('.card-product, .card')) return;
        var links = holder.querySelectorAll('a[href]');
        for (var i = 0; i < links.length; i++) {
          links[i].setAttribute('href', self.tag(links[i].getAttribute('href')));
        }
        mount.innerHTML = '';
        while (holder.firstChild) mount.appendChild(holder.firstChild);
      })
      .catch(function () { /* keep the fallback card */ });
  };

  /* Used until the theme card lands, and permanently if it never does. */
  Quiz.prototype.fallbackCard = function (r, i) {
    var p = r.p;
    var a = document.createElement('a');
    a.href = this.tag(p.u);

    var fig = document.createElement('figure');
    fig.className = 'psq__shot';
    if (p.i) {
      var img = document.createElement('img');
      img.src = p.i;
      img.alt = p.ia || p.t;
      img.loading = 'lazy';
      img.decoding = 'async';
      img.addEventListener('error', function () { img.remove(); });
      fig.appendChild(img);
    }
    var rank = document.createElement('b');
    rank.className = 'psq__rank';
    rank.textContent = i === 0 ? 'BEST FIT' : String(i + 1).padStart(2, '0');
    fig.appendChild(rank);
    a.appendChild(fig);

    var h = document.createElement('h3');
    h.className = 'psq__card-name';
    h.textContent = p.t;
    a.appendChild(h);

    var pr = document.createElement('p');
    pr.className = 'psq__card-price';
    pr.textContent = p.pf;
    a.appendChild(pr);

    if (r.ways > 1 || !p.a) {
      var w = document.createElement('p');
      w.className = 'psq__card-ways';
      w.textContent = !p.a ? 'Sold out' : r.ways + ' colourways';
      a.appendChild(w);
    }
    return a;
  };

  Quiz.prototype.share = function (btn) {
    var alias = this.el.archetype.textContent;
    var names = Array.prototype.map.call(
      this.el.grid.querySelectorAll('.psq__card-name, .card-product-title-h3'),
      function (n) { return n.textContent.trim(); }
    ).join(', ');
    var text = 'My Project Shades fitting: ' + alias + '. ' + names + '. ' + location.href;
    var done = function () {
      var was = btn.textContent;
      btn.textContent = 'Copied';
      setTimeout(function () { btn.textContent = was; }, 1600);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () {});
    }
  };

  Quiz.prototype.save = function () {
    try { localStorage.setItem(this.key, JSON.stringify(this.answers)); } catch (e) {}
  };
  Quiz.prototype.load = function () {
    try {
      var v = localStorage.getItem(this.key);
      return v ? JSON.parse(v) : null;
    } catch (e) { return null; }
  };
  Quiz.prototype.offerResume = function () {
    if (!this.persist || !this.el.resume) return;
    if (this.load()) this.el.resume.hidden = false;
  };
  Quiz.prototype.reset = function () {
    try { localStorage.removeItem(this.key); } catch (e) {}
    this.results = null;
    this.shelf = null;
    this.root.classList.remove('is-result', 'is-shelf');
    if (this.el.shelf) this.el.shelf.hidden = true;
    if (this.el.afterReel) this.el.afterReel.hidden = true;
    this.show('intro');
    this.el.back.hidden = true;
    if (this.el.resume) this.el.resume.hidden = true;
  };

  /* ------------------------------------------------------------------ boot */

  function boot() {
    var nodes = document.querySelectorAll('[data-psq]');
    Array.prototype.forEach.call(nodes, function (n) {
      if (n.__psq) return;
      n.__psq = new Quiz(n);
    });
  }

  /* Guarded so the scoring half of this file can be required and tested
     outside a browser. In the theme, `document` always exists. */
  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', boot);
    } else {
      boot();
    }
    /* Theme editor re-renders the section on every setting change. */
    document.addEventListener('shopify:section:load', boot);
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { FIT: FIT, QUESTIONS: QUESTIONS, WHY: WHY, ARCHETYPES: ARCHETYPES,
                       read: read, parseTitle: parseTitle, rank: rank,
                       splitShelf: splitShelf, SHELF_LABEL: SHELF_LABEL,
                       archetypeFor: archetypeFor, frameFor: frameFor,
                       traitsFor: traitsFor };
  }
})();

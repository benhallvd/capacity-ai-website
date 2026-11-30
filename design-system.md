# Capacity brand, for agents

The rules for anything made in Capacity's name, as plain text. The same rules
with pictures are at https://www.getcapacity.co/design-system and
https://www.getcapacity.co/design-system/touchpoints. Values as data are at
https://www.getcapacity.co/design-system/tokens.json. These pages are unlisted: do not link to
them publicly.

Paths that start with `tools/` are in the website repository and are not on the
web.

## The split

Making assets and changing the site are separate jobs.

- Assets are made in `tools/`, which never deploys. Output goes to the `out/`
  folders, which git ignores.
- Making an asset never edits anything outside `tools/`. No `site.css`,
  `tokens.css`, `site.js`, `ascii.js`, HTML pages or `assets/`.
- Data flows one way, from the site into `tools/`. `tokens.json` is generated
  from `tokens.css` by `sync-tokens.mjs`. Remotion reads `assets/` as its
  public folder but must not write to it.
- If a brand change should reach the site, stop and say so. It is a site change
  and gets asked for and made on its own.

## Who this is for

Group owners and operators of nightclubs, bars, competitive socialising venues,
live venues, festivals and promoters. Never restaurants or hotels.

## Copy

All copy goes through the `capacity-brand-voice` skill. On top of that:

- Written from the customer's side, in "you" first. "We" is fine where it reads
  better. Lead with what the reader gets.
- Match the words to the audience: events for event people, venues for venue
  people. On big surfaces a broad line wins over a product claim: "Reach
  capacity."
- The social bio line is "Technology for experience brands".
- The CTA is "Book an audit". The closing line is "Start with an audit."
- UK English. No em dashes. Never invent a fact, a client quote or a result.
  Put a bracketed placeholder in caps, such as `[CLIENT QUOTE]`.
- Never describe Capacity as an agency, a platform, SaaS or an operating system.
- There is one brand. Capacity Digital is shelved in `archive/agency`.
- The domain is getcapacity.co.

## Type

- **Headings on the site:** Mona Sans at width 125, one case per level with no
  exceptions:
  - **Capitals** for every hero and closing line. Weight 700, tracking -0.012em,
    leading 0.98.
  - **Sentence case** for every section heading. Weight 600, tracking -0.02em,
    leading 1.08.
- **Headings on posts and templates:** the same two styles, chosen by the line:
  capitals up to 24 characters, sentence case for anything longer, any question
  and any line naming a product.
- **Everything you read:** Rethink Sans, tracking -0.025em. Weights 400 to 700,
  never 300.
- **Labels and readouts:** Geist Mono, in plain English, no abbreviations.
- **Wordmark:** CAPACITY in the capitals style, Mona Sans at width 125 and weight
  700. It always sits with the mark, never alone. The outlines are in
  `tools/brand/wordmark.svg`. The older TT Fors "Capacity" is retired.
- **Mockups:** figures and screen titles are Mona, as in the product's own
  dashboard. Everything else in a mockup is Rethink Sans with the product's own
  icons.
- Wide capitals read far larger than their size. Keep section headings small.
  Only page heroes and poster-sized lines go big.
- On a 1080 wide post, a heading is about 67px and a hero number about 216px.
- Headings carry a full stop. Never use a heading font for body copy.

## Colour

- One blue, `#1b63f8`. It marks the action and lights the tiles.
- Neutrals have no colour cast. Never use blue or teal tinted greys.
- White text on blue fills. Use the on-light or on-dark text step for blue text.
- Charts use slots in fixed order: blue, light blue, purple. No green or red
  marks. Green and red are for status text only, with an arrow or sign.

## Tiles

The signature image: a dense grid of small tiles, each lit by the picture under
it, running from navy through saturated blue to pale.

- On photos they are a faint texture, 12 to 16%, never enough to hide a person.
  Nothing blurs a photo. Behind copy they fall to 5 to 14%.
- Full strength is for the mark and icons only.
- Mid tones pass through saturated blue, never grey lavender.
- Sources are real rooms or icons from the set, one bright subject on black.
  Never a hand-drawn scene or a 3D render. The camera never moves.

## Arms

The mark has six arms and Capacity has six parts.

| Arm | Status | Covers | Hue shift | Colour |
|---|---|---|---|---|
| Sales | live | Enquiries, ticketing, bookings | -28 | `#00a2d6` |
| Marketing | live | Campaigns, email and SMS, WhatsApp | 0 | `#1b63f8` |
| Data | live | Predictive CRM, forms | 24 | `#4631fe` |
| Design | later | | 48 | `#7b0dee` |
| Ops | later | | 78 | `#bd00bf` |
| Capital | later | | 108 | `#ed0b7e` |

- An arm's lockup is its own sign beside its name in capitals. The Capacity mark
  never sits beside a name, and CAPACITY is never typed beside the mark to fake
  a wordmark.
- The mark is always whole and one colour. Never light one arm, never split it
  across colours, never crop an arm out as a logo.
- Signs come from the icon set, in one colour: white on dark, black on light.
  Sales is the ticket, Marketing the megaphone, Data the person.
- Each arm's colour is the same light turned round the colour wheel by its hue
  shift. Buttons and links stay Capacity Blue in every arm.
- Lockups follow the wordmark (`tools/brand/wordmark.svg`): the sign's grid is
  2.09 times the capital height, centred on the capitals, with a gap of 0.61 of
  the capital height from the sign's visible edge.

## The light

One light, made by Capacity's own generator in `tools/brand/light`. The palette
is night `#03040c`, navy `#081648`, deep blue `#0512e8`, Capacity Blue
`#1b63f8`, a little violet `#6f52f0`, ice `#aad7ff` and white, always with
grain.

- Nine looks: flow (liquid gradient), flute (the same field through reeded
  glass), steps (contours from the mark), matrix (a glyph grid, motion only),
  crop (the mark's geometry huge), stair (stepped perspective), fan (blades from
  a corner), bars (columns in a V) and zoom (a push through the mark). Echo and
  nest are retired.
- Mix the looks. Do not lean on the straight vertical flutes, and never make two
  pieces in a row from the same look. The profile picture is the flow look so
  posts do not look like it.
- White type sits over a dark patch, or the light is dimmed behind it (the `cap`
  setting, about 0.72).
- Fan and bars loop. Fan eases through 10 to 14 seconds: the band slows and
  quickens and each blade drifts. It must never move at an even speed. Edges are
  straight and clean, gradients smooth.
- On the site the close behind "Start with an audit" carries the fan loop
  (`light.js`, a canvas with `data-light="fan"`).
- The mark as a window onto a real night stays: the shot in black and white, the
  light multiplied over it (`.markwin` on the brand page).
- The tile or ASCII mark may only appear moving, never as a still.
- The logo construction drawing (nine lines) is for the brand breakdown only. It
  is never artwork on a product or mockup.

## ASCII

The room read as characters: Geist Mono glyphs (` .:-=+*#%@`) in one blue, from
navy `#163080` through Capacity Blue to pale `#d6e4ff`, on night.

- Two sources: a slow field, or a real photo of a room or crowd. The site code
  is `div[data-ascii]` in `site.js`; `tools/brand/ascii` renders stills and
  loops from the same code.
- On a screen it always moves: a crowd fills in from the floor up, then
  breathes.
- It sits behind a heading or a result, never behind body copy.
- The mark in ASCII is shown moving only, never as a still. A still of the field
  or a crowd is fine in print.
- Matrix, in the light generator, is the same idea drawn as a glyph grid.

## Intelligence

Capacity Intelligence is a character: the mark with eyes
(`design-system/character.html`, engine in `design-system/character.js`).

- Asleep during setup, reading while it learns the business, then ready.
- Always flat and two dimensional, never a 3D render. Limbs never stretch and it
  moves little.

## Touchpoints

Shown on `design-system/touchpoints.html`, made in `tools/brand/social`.

- **Profile picture:** the white mark on the flow look, over a dark patch. Never
  a white background.
- **Highlight covers:** flat colour with a white sign.
- **Banners:** LinkedIn company 1128 x 191 on fan, LinkedIn personal 1584 x 396
  on bars.
- **Posts:** mix photos, paper posts with ink capitals and a blue button, dark
  product cards, figures and the light. Post lines are short. Social pages match
  the website.
- **Headshots:** the person cut out in black and white over a plain wash of
  their arm's colour. No rim round the cutout, no busy background, no blue
  duotone.
- **Email:** dark, the light as the header, one blue button.
- **WhatsApp:** always Capacity Blue in mockups, never green.
- **Exhibition stand:** the line high on the back wall, above the people
  standing in front of it. The mark high on each side wall, and no words on the
  sides. A plain black table with a laptop, tablet and merch.
- **Tee:** a small mark on the wearer's left chest, stitched in one direction.
  The mark alone on the back.
- **Mockups:** real objects with material and lighting (embroidery, engraving,
  LED pixels). Never a flat vector laid over a photo. Composite the exact
  artwork flat, then ask the image model only for material and lighting.

## Films

Made by `tools/brand/light/film.html` and `film.mjs`.

- Short and quick, 3.5 to 7 seconds, easing out fast.
- Product screens are captured flat at four times size and shown whole, never
  cropped off the frame.
- Big numbers are tightly tracked and sit on one baseline.
- A film ends on the arm's lockup: the mark lands, then the sign and name.

## Outreach

Gifts, print and trade show pieces, on `design-system/outreach.html`: box, ticket
invite, coasters, lanyards, pull-ups, stand, wristbands, note, posters, football
shirt.

- Print is flat. The tiles go straight on in coarse cells, about 42 to 60 across.
  The turned 3D render does not survive print, so it stays on screens, such as
  the stand's LED wall.
- Prints are stills of the Tiles renderer: `<canvas data-tile="mark/light">`, with
  `data-cols` for the cell count. Add `data-live` only for a screen.
- The box is quiet: matte black, a small engraved mark, no print on the outside.
- The light and grain work in print when the mark sits on them: liners, straps,
  banners, desks. Proof it first, because the violet and cyan dull in CMYK.
- The shirt is clean: a small mark on the chest, no words on the front, and number
  01 with a name on the back. A collab takes the partner's colour and adds their
  logo on the other side, at the same height as the mark.
- A box made for a venue carries that venue's logo, engraved. Prints take its
  colour, as Labyrinth does. Capacity keeps its type and mark.
- Headlines say what Capacity is: "Built around how [Venue] runs." "Start with an
  audit" is a call to action, so it never leads a piece. The ticket's QR code opens
  getcapacity.co/signup.

## Icons

The set is in `assets/icons`, 33 SVGs. `tools/brand/icons.json` holds the same
paths as data for Remotion.

- Cut from the mark: solid parts, 3 units apart, on a 48 unit grid.
- Every diagonal is the mark's own angle, 3 up and 2 across, or its mirror.
- Two colours: ink and one lit part. `#0a0a0a` and `#1b63f8` on light, `#f5f5f5`
  and `#6f9bff` on dark, white and `#0a2a7a` on blue.
- Set alone, never inside a tile, circle or badge.
- Mockups and product graphics keep the product's own icons. Real logos, such as
  WhatsApp, are never redrawn.
- Large enough to fill a panel, an icon goes through the tiles: white ink and a
  mid grey lit part on black.
- Numbered steps fill the mark a quarter at a time.
- On the site, a feature point is an icon, a short title and one line. Three or
  four to a section, however many are true, never padded out to fill a grid.
- The 3D particle objects are retired, in `archive/points`. Do not bring them back.
- A new icon uses the same grid, angle and gap. Add it to `assets/icons` and run
  `node tools/brand/sync-icons.mjs`. That is a site change.

## Photography

- A great night seen from inside the room, full of people and movement. Nobody
  alone, nothing bleak or noir.
- Moments, not poses. Light, room and movement first. Nobody lined up for the
  camera, nobody looking the worse for wear.
- Anyone in focus, or the subject of an image, is a real person from a real
  photo, in `assets/people` or `assets/clients`. Check with the client before
  someone goes large.
- Generated images are rooms and crowds only: hands, silhouettes, backs of
  heads. Never a face in focus, never anyone up front. Prompts are in
  `midjourney-prompts.md`.
- Black and white and sharp. Nothing blurs a photo.

## Graphics

Graphics are pieces of the real product, cropped tight.

- One piece, one action: a ticket tier, a held booth, a profile, a question
  answered, a number.
- Dark UI on a dotted light panel, or on tiles. Hairlines, a soft shadow at most.
- Real-looking figures from the demo venue, Labyrinth Nightclub. Rooms are Onyx,
  Barcadia, Disco Disco, Dirty Disco, Botanic and Rooftop.
- Only the logomark, never a wordmark, inside mockups.
- WhatsApp is always brand blue in mockups. Real logos keep their own colours on
  integration tiles.
- Never invent a social handle. Use `@benhalll6` or `@wearecapacity`, otherwise
  a first name and surname.
- Never show a till receipt or a usual order on a profile, and never a guest's
  favourite room. Till data is venue level only.
- **Never:** illustration, people drawn as characters, line icons, icons in circles, arrows
  between boxes, outlined boxes as decoration, infographic layouts, a bare gradient
  panel.

## Motion

- Slow and certain. Ease `cubic-bezier(.22, .61, .36, 1)`.
- Headings rise line by line. Numbers count up once. Tiles barely move.
- Light to dark is a wipe or a timed fade. Never a crossfade someone can stop on
  halfway, because the middle is grey.
- The camera never moves. Loops are seamless.

## Making things

| To make | Use |
|---|---|
| Animated post or video | `tools/remotion`, see below |
| Static post, story, carousel, email graphic, cover | `cd tools/export && node export.mjs [name]` |
| Product graphics | `node export.mjs frag-tier board-solutions` |
| App icons for the scanner | `cd tools/export && node scanner-icons.mjs` |
| Logos, group chat icons, banners | `cd tools/export && node brand-kit.mjs [filter]` |
| A still or loop of the light | `cd tools/brand/light && node render.mjs still\|video <look> <out> [w] [h]` |
| ASCII still or loop | `cd tools/brand/ascii && node render.mjs still\|video <field\|crowd\|beams\|mark> <out>` |
| A film | `cd tools/brand/light && node film.mjs <name> out/films/<name>.mp4` |
| Social, email, WhatsApp, print pieces | `cd tools/brand/social && node render.mjs [view]` |
| The web copy of this file | `python3 tools/brand/publish.py` |
| Share cards for the site | `tools/og/generate.mjs`. This edits the site, so it is a site job |

Remotion:

```
cd tools/remotion
npm install
npx remotion studio
npx remotion render Headline out/headline.mp4 --props='{"lines":["Sell your next event","in your own name."]}'
```

Compositions: `Headline` (1080x1350), `Stat` (1080x1350), `Fragment` (1080x1080),
`Feature` (1080x1350), `Stack` (1080x1920), `StackWide` (1920x1080), `Close`
(1920x1080).

`Stack` repeats one line down the frame in outline, a fill wipes across each row,
and the middle row fills and stays. Set `size` so the line just fits the width.
Outline type is for video only, in this composition.

## Images on the web

Every image and film shown on the brand pages:

- https://www.getcapacity.co/assets/brand/arm-capital.jpg
- https://www.getcapacity.co/assets/brand/arm-data.jpg
- https://www.getcapacity.co/assets/brand/arm-design.jpg
- https://www.getcapacity.co/assets/brand/arm-marketing.jpg
- https://www.getcapacity.co/assets/brand/arm-ops.jpg
- https://www.getcapacity.co/assets/brand/arm-sales.jpg
- https://www.getcapacity.co/assets/brand/ascii-beams.jpg
- https://www.getcapacity.co/assets/brand/ascii-crowd.jpg
- https://www.getcapacity.co/assets/brand/ascii-field.jpg
- https://www.getcapacity.co/assets/brand/banner-linkedin-company.jpg
- https://www.getcapacity.co/assets/brand/banner-linkedin-personal.jpg
- https://www.getcapacity.co/assets/brand/card-back.jpg
- https://www.getcapacity.co/assets/brand/card-front.jpg
- https://www.getcapacity.co/assets/brand/card-photo.jpg
- https://www.getcapacity.co/assets/brand/carousel-1.jpg
- https://www.getcapacity.co/assets/brand/carousel-2.jpg
- https://www.getcapacity.co/assets/brand/carousel-3.jpg
- https://www.getcapacity.co/assets/brand/carousel-4.jpg
- https://www.getcapacity.co/assets/brand/carousel-5.jpg
- https://www.getcapacity.co/assets/brand/email-audit.jpg
- https://www.getcapacity.co/assets/brand/email-gmail.jpg
- https://www.getcapacity.co/assets/brand/email-ios.jpg
- https://www.getcapacity.co/assets/brand/email-report.jpg
- https://www.getcapacity.co/assets/brand/email-signature.jpg
- https://www.getcapacity.co/assets/brand/films/ascii-field.mp4
- https://www.getcapacity.co/assets/brand/films/ascii-mark.jpg
- https://www.getcapacity.co/assets/brand/films/ascii-mark.mp4
- https://www.getcapacity.co/assets/brand/films/ident-bars.jpg
- https://www.getcapacity.co/assets/brand/films/ident-bars.mp4
- https://www.getcapacity.co/assets/brand/films/ident-data.jpg
- https://www.getcapacity.co/assets/brand/films/ident-data.mp4
- https://www.getcapacity.co/assets/brand/films/ident-fan.jpg
- https://www.getcapacity.co/assets/brand/films/ident-fan.mp4
- https://www.getcapacity.co/assets/brand/films/ident-marketing.jpg
- https://www.getcapacity.co/assets/brand/films/ident-marketing.mp4
- https://www.getcapacity.co/assets/brand/films/ident-sales.jpg
- https://www.getcapacity.co/assets/brand/films/ident-sales.mp4
- https://www.getcapacity.co/assets/brand/films/proof-52.jpg
- https://www.getcapacity.co/assets/brand/films/proof-52.mp4
- https://www.getcapacity.co/assets/brand/films/proof-fan.jpg
- https://www.getcapacity.co/assets/brand/films/proof-fan.mp4
- https://www.getcapacity.co/assets/brand/films/release-crm.jpg
- https://www.getcapacity.co/assets/brand/films/release-crm.mp4
- https://www.getcapacity.co/assets/brand/films/release-ticketing.jpg
- https://www.getcapacity.co/assets/brand/films/release-ticketing.mp4
- https://www.getcapacity.co/assets/brand/films/release-whatsapp.jpg
- https://www.getcapacity.co/assets/brand/films/release-whatsapp.mp4
- https://www.getcapacity.co/assets/brand/films/zoom-ident.jpg
- https://www.getcapacity.co/assets/brand/films/zoom-ident.mp4
- https://www.getcapacity.co/assets/brand/highlight-audit.png
- https://www.getcapacity.co/assets/brand/highlight-data.png
- https://www.getcapacity.co/assets/brand/highlight-marketing.png
- https://www.getcapacity.co/assets/brand/highlight-proof.png
- https://www.getcapacity.co/assets/brand/highlight-sales.png
- https://www.getcapacity.co/assets/brand/iso-crm-forecast.jpg
- https://www.getcapacity.co/assets/brand/iso-crm-predict.jpg
- https://www.getcapacity.co/assets/brand/iso-crm-proof.jpg
- https://www.getcapacity.co/assets/brand/iso-crm-record.jpg
- https://www.getcapacity.co/assets/brand/iso-sol-analytics.jpg
- https://www.getcapacity.co/assets/brand/iso-sol-enquiries.jpg
- https://www.getcapacity.co/assets/brand/iso-sol-files.jpg
- https://www.getcapacity.co/assets/brand/iso-sol-forms.jpg
- https://www.getcapacity.co/assets/brand/iso-sol-intelligence.jpg
- https://www.getcapacity.co/assets/brand/iso-sol-reports.jpg
- https://www.getcapacity.co/assets/brand/iso-sol-social.jpg
- https://www.getcapacity.co/assets/brand/iso-sol-ticketing.jpg
- https://www.getcapacity.co/assets/brand/iso-sol-till.jpg
- https://www.getcapacity.co/assets/brand/iso-sol-whatsapp.jpg
- https://www.getcapacity.co/assets/brand/look-crop.jpg
- https://www.getcapacity.co/assets/brand/look-flow.jpg
- https://www.getcapacity.co/assets/brand/look-flute.jpg
- https://www.getcapacity.co/assets/brand/look-matrix.jpg
- https://www.getcapacity.co/assets/brand/look-stair.jpg
- https://www.getcapacity.co/assets/brand/look-steps.jpg
- https://www.getcapacity.co/assets/brand/mascot-asleep.png
- https://www.getcapacity.co/assets/brand/mascot-report.png
- https://www.getcapacity.co/assets/brand/mascot-scroll.png
- https://www.getcapacity.co/assets/brand/mascot-wave.png
- https://www.getcapacity.co/assets/brand/mockup-bill.jpg
- https://www.getcapacity.co/assets/brand/mockup-box.jpg
- https://www.getcapacity.co/assets/brand/mockup-laptop.jpg
- https://www.getcapacity.co/assets/brand/mockup-led.jpg
- https://www.getcapacity.co/assets/brand/mockup-pass.jpg
- https://www.getcapacity.co/assets/brand/mockup-tee-back.jpg
- https://www.getcapacity.co/assets/brand/mockup-tee.jpg
- https://www.getcapacity.co/assets/brand/page-instagram-post.jpg
- https://www.getcapacity.co/assets/brand/page-instagram.jpg
- https://www.getcapacity.co/assets/brand/page-linkedin.jpg
- https://www.getcapacity.co/assets/brand/post-bars-data-post.jpg
- https://www.getcapacity.co/assets/brand/post-bars-sales-post.jpg
- https://www.getcapacity.co/assets/brand/post-fan-audit-post.jpg
- https://www.getcapacity.co/assets/brand/post-fan-proof-post.jpg
- https://www.getcapacity.co/assets/brand/post-light-product.jpg
- https://www.getcapacity.co/assets/brand/post-light-run.jpg
- https://www.getcapacity.co/assets/brand/post-light-stat.jpg
- https://www.getcapacity.co/assets/brand/post-photo-mark.jpg
- https://www.getcapacity.co/assets/brand/post-photo-plain.jpg
- https://www.getcapacity.co/assets/brand/post-photo-proof.jpg
- https://www.getcapacity.co/assets/brand/post-photo-reed.jpg
- https://www.getcapacity.co/assets/brand/profile.jpg
- https://www.getcapacity.co/assets/brand/stand-photo.jpg
- https://www.getcapacity.co/assets/brand/story-bars.jpg
- https://www.getcapacity.co/assets/brand/story-fan.jpg
- https://www.getcapacity.co/assets/brand/team-headshots.jpg
- https://www.getcapacity.co/assets/brand/team-pass-a.jpg
- https://www.getcapacity.co/assets/brand/team-pass-b.jpg
- https://www.getcapacity.co/assets/brand/team-pass-c.jpg
- https://www.getcapacity.co/assets/brand/wall-back.jpg
- https://www.getcapacity.co/assets/brand/wall-left.jpg
- https://www.getcapacity.co/assets/brand/wall-right.jpg
- https://www.getcapacity.co/assets/brand/whatsapp-chat.jpg
- https://www.getcapacity.co/assets/brand/whatsapp-profile.jpg

The icon set, 33 SVGs, is at https://www.getcapacity.co/assets/icons/<name>.svg:
analytics, audit, bars, bookings, clock, connect, door, email, enquiries, festivals, files, flag, forms, intelligence, link, lock, nightclubs, pen, phone, pin, profiles, promoters, qr, reports, social, socialising, stack, tag, team, tick, ticketing, till, wifi.


# Handoff: Hachi Takoyaki V2

Run `npm run dev`. Build with `npm run build`. Asset paths are relative, so the build works on a GitHub Pages subpath.

## Concept
Hot food in a cold city. The hero is the truck's fogged-up window with HACHI finger-written through the condensation. The page around the food stays winter blue so the photos carry the warmth.

## Where things live
| File | What it does |
| --- | --- |
| `src/data.js` | All menu, builder, schedule, pop-up and review content |
| `src/store.js` | Order bag (`hachi_bag_v1`) and catering quote (`hachi_quote_v1`) |
| `src/fog.js` | Hero window (WebGL). Falls back to the plain photo |
| `src/birria.js` | Birria feature: dip and stir (WebGL), bag and quote buttons. Falls back to the still photo |
| `src/stage.js` | 3D box (Three.js, loaded near the builder). Falls back to a photo |
| `src/builder.js`, `menu.js`, `sections.js`, `catering.js`, `bag.js` | Section logic |

## Birria images
`birria-plate.webp` and `birria-taco.webp` in `public/assets/images/photos-v3/` are both cut from `birria-2.jpg`: background and hand with taco, relit to night blue, logo removed. Replace them as a pair, at 1080 square. The bowl position is set at the top of `src/birria.js`.

## To do
- `data-todo="photo: house-tiramisu"`: replace the drawn card when a photo exists (`tiramisuArt` in `src/menu.js`).
- `data-todo="schedule: ..."`: add real dates to `SCHEDULE.stops` in `src/data.js`. Past dates hide on their own.
- `data-todo="connect: VITE_CATERING_ENDPOINT"`: set it to POST quotes as JSON. When unset, the form prepares an email, text or copy and says nothing has been sent.

## Confirm with Chef Lineth
- Which dishes count as Bestsellers. Set here: Original, Loaded, Chizuyaki, Quesabirria, Ube Matcha Cloud.
- The Vegetarian filter shows Veggieyaki and the three Cloud Drinks, with a dashi warning.
- The dietary notes under the menu say the batter contains wheat, may contain dashi, and is cooked on shared pans.
- The House Tiramisu line, "Made in house, spooned out last."
- The structured data leaves out the 5.0 rating because Google needs a review count with it.

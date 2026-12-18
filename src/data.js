// Everything you can buy, find and do in The Last Drop.
// Numbers here are tuned with the balancing script; edit with care.

export const ECON = {
  volume: 1_600_000,      // litres in Hollowmere at the start (game scale)
  basePrice: 0.1,         // $ per litre at the Co-op trough
  bottleMult: 3,          // souvenir bottles sell at this × price × (1 + hype)
  pumpGrowth: 1.12,       // each extra pump of a tier costs this much more
  minPumpDepth: 0.3,      // water needed under a pump to work (m)
  liftCurve: 2.4,         // efficiency = 1 - (lift / maxLift) ^ liftCurve
};

// Carry containers: one is held at a time, the best one bought.
export const CONTAINERS = [
  { id: 'mug', name: "Grandpa's mug", cap: 0.35, cost: 0, speed: 1,
    desc: 'Chipped, enamel, says WORLD\'S OKAYEST FISHERMAN. Holds about a third of a litre.' },
  { id: 'pan', name: 'Saucepan', cap: 1.5, cost: 0.5, speed: 1,
    desc: 'From the cabin kitchen drawer. Grandpa would want this.' },
  { id: 'bucket', name: 'Steel bucket', cap: 8, cost: 3, speed: 0.97,
    desc: 'The classic. Eight litres of honest work.' },
  { id: 'yoke', name: 'Yoke & twin buckets', cap: 22, cost: 18, speed: 0.92,
    desc: 'A shoulder yoke with two big pails. Old-fashioned, very effective, mildly painful.' },
  { id: 'barrel', name: 'Barrel dolly', cap: 60, cost: 110, speed: 0.86,
    desc: 'A rain barrel strapped to a hand truck. Scoop, wheel, dump.' },
  { id: 'tank', name: 'Backpack tank', cap: 150, cost: 700, speed: 0.85,
    desc: 'A 150 litre bladder pack with a suction wand. You look like a ghostbuster for puddles.' },
];

// Pumps are placed in the water and pipe straight to the Co-op tank.
// lift: how many metres they can push water up before giving out.
export const PUMPS = [
  { id: 'p1', name: 'Bilge Buddy', flow: 1.2, lift: 6, cost: 20, color: 0xf2c230,
    desc: 'A tiny 12-volt boat pump on a foam float. Cute. Tireless. Weak.' },
  { id: 'p2', name: 'Trash pump', flow: 5, lift: 10, cost: 220, color: 0xd9452b,
    desc: 'A petrol pump on a little raft. Eats leaves, sand and the occasional sock.' },
  { id: 'p3', name: 'Diesel workhorse', flow: 22, lift: 16, cost: 1_600, color: 0x3d8b4f,
    desc: 'Loud, smoky and absolutely reliable. Pontoons included.' },
  { id: 'p4', name: 'Fire engine pump', flow: 90, lift: 22, cost: 35_000, color: 0xc8202a,
    desc: 'Bought at the county auction. Still has the siren. Please do not use the siren.' },
  { id: 'p5', name: 'Dewatering rig', flow: 380, lift: 28, cost: 420_000, color: 0xf08a1c,
    desc: 'The kind of pump mines use. Comes on its own barge.' },
  { id: 'p6', name: 'Hydro Titan', flow: 1600, lift: 42, cost: 2_200_000, color: 0x2a66c9,
    desc: 'Twin turbines, a barge the size of a house, and enough lift to empty a canyon.' },
];

export const HELPERS = {
  baseCost: 8, growth: 1.38, max: 12,   // max rises with the bunkhouse
  // per helper level: bucket size (L), walking speed (m/s)
  levels: [
    { cap: 6, speed: 2.4 },
    { cap: 16, speed: 2.5 },
    { cap: 40, speed: 3.2 },
    { cap: 100, speed: 3.3 },
    { cap: 260, speed: 3.8 },
  ],
  names: ['Pip', 'Marta', 'Old Sal', 'Teddy', 'June', 'Bram', 'Rosa', 'Kit', 'Ike', 'Dot',
    'Nell', 'Gus', 'Wren', 'Abe', 'Lottie', 'Hank', 'Mabel', 'Otis', 'Fern', 'Clem'],
};

// One-time upgrades. effect keys are read by economy.js.
export const UPGRADES = [
  // gear
  { id: 'shoes', cat: 'gear', name: 'Running shoes', cost: 45, effect: { speed: 1.25 },
    desc: 'Move 25% faster. Grandpa\'s were two sizes too big; these fit.' },
  { id: 'phone', cat: 'gear', name: 'Catalog on your phone', cost: 350, effect: { phone: 1 },
    desc: 'Order from anywhere with the B key. Delivery is, somehow, instant.' },
  { id: 'waders', cat: 'gear', name: 'Chest waders', cost: 220, effect: { wade: 1.8 },
    desc: 'Wade up to 1.8 m deep instead of 1.2 m. Reach further out to place pumps.' },
  { id: 'headlamp', cat: 'gear', name: 'Headlamp', cost: 900, effect: { lamp: 1 },
    desc: 'Toggle with F. Night work is still work.' },
  // crew
  { id: 'crew1', cat: 'crew', name: 'Proper buckets for the crew', cost: 150, effect: { helperLvl: 1 }, req: { helpers: 1 },
    desc: 'Helpers carry 16 L instead of 6 L.' },
  { id: 'boots', cat: 'crew', name: 'Work boots for the crew', cost: 500, effect: { helperSpeed: 1.3 }, req: { helpers: 3 },
    desc: 'Helpers walk 30% faster. No more slipping on the wet sand.' },
  { id: 'crew2', cat: 'crew', name: 'Wheelbarrows for the crew', cost: 1_100, effect: { helperLvl: 2 }, req: { up: 'crew1' },
    desc: 'Helpers carry 40 L and move faster.' },
  { id: 'bunk', cat: 'crew', name: 'Bunkhouse', cost: 3_500, effect: { helperMax: 20 }, req: { helpers: 12 },
    desc: 'Room for 8 more helpers. Hire up to 20.' },
  { id: 'crew3', cat: 'crew', name: 'Hand carts for the crew', cost: 9_000, effect: { helperLvl: 3 }, req: { up: 'crew2' },
    desc: 'Helpers haul 100 L a trip in two-wheeled water carts.' },
  { id: 'relay', cat: 'crew', name: 'Bucket-chain relay', cost: 26_000, effect: { relay: 0.5 }, req: { up: 'boots' },
    desc: 'The crew passes water hand to hand. Every trip is half as long, however far the shore has moved.' },
  { id: 'crew4', cat: 'crew', name: 'Mule carts for the crew', cost: 75_000, effect: { helperLvl: 4 }, req: { up: 'crew3' },
    desc: 'Each helper leads a mule with a 260 L water cart. The mules have opinions.' },
  // pumping
  { id: 'hose1', cat: 'pumping', name: 'Wide-bore hoses', cost: 700, effect: { hose: 1.25 }, req: { pumps: 1 },
    desc: 'All pumps move 25% more water.' },
  { id: 'boost1', cat: 'pumping', name: 'Booster station Mk I', cost: 2_200, effect: { lift: 4 }, req: { pumps: 1 },
    desc: '+4 m of lift for every pump. Pumps lose power the deeper the water gets: boosters fight back.' },
  { id: 'crawler', cat: 'pumping', name: 'Crawler tracks', cost: 4_500, effect: { crawler: 1 }, req: { pumps: 3 },
    desc: 'Stranded pumps crawl downhill to the water by themselves. No more babysitting.' },
  { id: 'tune', cat: 'pumping', name: 'Pump tune-up kit', cost: 12_000, effect: { hose: 1.15 }, req: { up: 'hose1' },
    desc: 'New gaskets, clean filters, a little oil. All pumps move 15% more water.' },
  { id: 'hose2', cat: 'pumping', name: 'Smooth-bore pipe', cost: 32_000, effect: { hose: 1.25 }, req: { up: 'hose1' },
    desc: 'All pumps move another 25% more water.' },
  { id: 'boost2', cat: 'pumping', name: 'Booster station Mk II', cost: 55_000, effect: { lift: 8 }, req: { up: 'boost1' },
    desc: '+8 m of lift for every pump.' },
  { id: 'autodeploy', cat: 'pumping', name: 'Pump drop service', cost: 90_000, effect: { autodeploy: 1 }, req: { up: 'crawler' },
    desc: 'New pumps are dropped straight into the lake for you. You can still place them by hand.' },
  { id: 'hose3', cat: 'pumping', name: 'Turbo impellers', cost: 800_000, effect: { hose: 1.5 }, req: { up: 'hose2' },
    desc: 'All pumps move 50% more water.' },
  { id: 'boost3', cat: 'pumping', name: 'Booster station Mk III', cost: 1_300_000, effect: { lift: 14 }, req: { up: 'boost2' },
    desc: '+14 m of lift for every pump. Enough to pull water out of the deepest hole.' },
  // business
  { id: 'market1', cat: 'business', name: 'Dryburg farms contract', cost: 60, effect: { price: 1.5 },
    desc: 'The farmers outside Dryburg will pay 50% more per litre.' },
  { id: 'stand', cat: 'business', name: 'Roadside water stand', cost: 450, effect: { price: 1.3 }, req: { up: 'market1' },
    desc: 'Sell cups of lake water to passing drivers. 30% more per litre.' },
  { id: 'market2', cat: 'business', name: 'Pipeline to Dryburg', cost: 2_600, effect: { price: 2 }, req: { up: 'stand' },
    desc: 'A proper pipe to the town reservoir. Price per litre doubles.' },
  { id: 'bottle1', cat: 'business', name: 'Souvenir bottling table', cost: 1_500, effect: { bottler: 10 }, req: { relics: 2 },
    desc: 'Bottles 10 L/s as "Genuine Hollowmere Monster Water". Sells for 3× the price, boosted by hype.' },
  { id: 'deck', cat: 'business', name: 'Monster-watch deck', cost: 3_000, effect: { deck: 3 }, req: { relics: 3 },
    desc: 'A viewing deck for tourists. Tickets earn money every second, boosted by hype.' },
  { id: 'shack', cat: 'business', name: 'Lakeside snack shack', cost: 15_000, effect: { deck: 12 }, req: { up: 'deck' },
    desc: 'Hot dogs and lemonade for the monster-watchers. Tourists stay longer and spend more.' },
  { id: 'market3', cat: 'business', name: 'Regional water board', cost: 60_000, effect: { price: 2 }, req: { up: 'market2' },
    desc: 'Supply the whole valley. Price per litre doubles again.' },
  { id: 'bottle2', cat: 'business', name: 'Bottling line', cost: 30_000, effect: { bottler: 100 }, req: { up: 'bottle1' },
    desc: 'A real conveyor line. Bottles 100 L/s.' },
  { id: 'gift', cat: 'business', name: 'Gift shop', cost: 60_000, effect: { deck: 40 }, req: { up: 'deck' },
    desc: 'Plush monsters, snow globes, "I DRAINED HOLLOWMERE" shirts. Much more tourist money.' },
  { id: 'ads', cat: 'business', name: 'Radio advert', cost: 400_000, effect: { price: 1.3 }, req: { up: 'market3' },
    desc: '"Hollowmere water: as seen at the bottom of a lake." Buyers pay 30% more per litre.' },
  { id: 'bottle3', cat: 'business', name: 'Bottling plant', cost: 700_000, effect: { bottler: 600 }, req: { up: 'bottle2' },
    desc: 'A full plant. Bottles 600 L/s.' },
  { id: 'market4', cat: 'business', name: 'Export licence', cost: 1_500_000, effect: { price: 2.5 }, req: { up: 'market3' },
    desc: 'Hollowmere water, now shipped worldwide. Price per litre × 2.5.' },
  { id: 'museum', cat: 'business', name: 'Monster museum', cost: 1_200_000, effect: { deck: 300 }, req: { up: 'gift' },
    desc: 'Grandpa\'s notebooks behind glass. Tourists queue round the block.' },
];

// Springs burst open as the water pressure drops. Cap them to stop the inflow.
export const SPRINGS = [
  { id: 's1', name: 'Pebble spring', depth: 4.2, inflow: 120, capCost: 6_000, at: [52, 4.2] },
  { id: 's2', name: 'Cold spring', depth: 11.6, inflow: 260, capCost: 90_000, at: [162, 11.6] },
  { id: 's3', name: 'Deep vent', depth: 24, inflow: 900, capCost: 450_000, crater: [200, 24] },
];

// Things on the lakebed. at: [angle in degrees around the lake, depth] marches in from
// the shore; crater: [angle around the crater, depth] marches in from the crater rim.
export const RELICS = [
  { id: 'rod', name: "Grandpa's fishing rod", model: 'rod', at: [84, 0.12], reward: 2, hype: 0.05,
    lore: 'Snapped clean in half. Grandpa\'s notebook, June 3rd 1968: "She took the whole rod. Didn\'t even want the worm."' },
  { id: 'tackle', name: 'Rusty tackle box', model: 'tackle', at: [104, 0.3], reward: 6, hype: 0.03,
    lore: 'Full of lures. Every single one has a bite mark the size of a coffee table.' },
  { id: 'camera', name: 'Waterproof camera, 1974', model: 'camera', at: [71, 0.62], reward: 18, hype: 0.15,
    lore: 'One frame survived: a blurry neck rising out of the mist. Or a log. (It is not a log.)' },
  { id: 'rowboat', name: 'Rowboat "Persistence"', model: 'rowboat', set: true, at: [122, 1.05], reward: 45, hype: 0.1,
    lore: 'Grandpa\'s rowboat, sunk in 1991. There is a dent in the hull shaped exactly like a very large chin.' },
  { id: 'scale', name: 'Giant scale', model: 'scale', at: [58, 1.8], reward: 140, hype: 0.2,
    lore: 'Dinner-plate sized, faintly green, and warm to the touch. It smells like pond and old pennies.' },
  { id: 'sedan', name: "Mayor Pike's sedan", model: 'sedan', set: true, at: [138, 2.7], reward: 260, hype: 0.1,
    lore: 'Reported stolen in 1979. The keys are in the ignition and the handbrake is off. Mystery solved.' },
  { id: 'strongbox', name: 'Strongbox', model: 'strongbox', at: [28, 3.5], reward: 950, hype: 0.05,
    lore: 'Someone\'s life savings in old silver coins. The Dryburg bank takes them, grumbling.' },
  { id: 'bottle1', name: 'Message in a bottle', model: 'bottle', at: [95, 4.6], reward: 320, hype: 0.2,
    lore: 'Grandpa\'s handwriting: "If anybody finds this: she\'s real, she\'s shy, and she LOVES sardines."' },
  { id: 'prints', name: 'Trail of footprints', model: 'prints', set: true, at: [-12, 6.0], reward: 1_600, hype: 0.25,
    lore: 'Webbed prints, each one bigger than a bathtub, heading straight for the middle of the lake.' },
  { id: 'hut', name: 'Sunken ice-fishing hut', model: 'hut', set: true, at: [178, 7.4], reward: 2_600, hype: 0.1,
    lore: 'HOLLOWMERE ICE FISHING CLUB, EST. 1958. DISSOLVED 1959. Nobody in Dryburg talks about the winter of \'59.' },
  { id: 'bell', name: "Ship's bell", model: 'bell', at: [-70, 8.6], reward: 4_200, hype: 0.15,
    lore: 'Engraved S.S. MARIGOLD. A lake steamer that sank "in perfectly calm water" in 1903.' },
  { id: 'wreck', name: 'Wreck of the S.S. Marigold', model: 'wreck', set: true, at: [-88, 10.6], reward: 9_000, hype: 0.3,
    lore: 'A paddle steamer, folded in the middle like something gave it a long, affectionate hug.' },
  { id: 'circle', name: 'Ancient stone circle', model: 'circle', set: true, at: [12, 12.1], reward: 15_000, hype: 0.35,
    lore: 'Carvings of a long-necked figure, surrounded by tiny people. Bowing? Waving? Swimming? Hard to say.' },
  { id: 'sub', name: 'Expedition submarine "Deep Hope"', model: 'sub', set: true, at: [-138, 12.4], reward: 22_000, hype: 0.3,
    lore: 'The 1977 Hollowmere Expedition. Last logbook entry: "Something is looking in the porthole. It seems... friendly?"' },
  { id: 'lookout', name: "Grandpa's island lookout", model: 'lookout', set: true, island: true, revealAt: -1.0, reward: 150, hype: 0.3,
    lore: 'A folding chair, a flask and a pair of binoculars. Forty years of notes, all the same: "Saw her again tonight."' },
  { id: 'helmet', name: 'Brass diving helmet', model: 'helmet', crater: [130, 15.5], reward: 18_000, hype: 0.15,
    lore: 'From the 1920s. Empty, thank goodness. There is a polite tooth mark on the visor.' },
  { id: 'skin', name: 'Shed skin', model: 'skin', set: true, crater: [-20, 18.5], reward: 30_000, hype: 0.35,
    lore: 'A translucent skin fifteen metres long, neatly folded. Whatever lives down here is tidy. And big.' },
  { id: 'bottle2', name: 'Second message in a bottle', model: 'bottle', crater: [60, 21], reward: 25_000, hype: 0.1,
    lore: 'Grandpa again: "Tried to drain the lake once, with my mug. Gave up after three cups. Figured she\'s down there because it\'s home."' },
  { id: 'egg', name: 'Giant eggshell', model: 'egg', set: true, crater: [-110, 25], reward: 70_000, hype: 0.4,
    lore: 'Hatched a long, long time ago. The inside is lined with the softest moss you have ever touched.' },
  { id: 'paintings', name: 'Cave paintings', model: 'paintings', set: true, crater: [-160, 28.5], reward: 120_000, hype: 0.35,
    lore: 'Painted when the lake was young. A long-necked figure in the middle, and people dancing in rings around her.' },
  { id: 'lure', name: 'The golden lure', model: 'lure', crater: [80, 32.5], reward: 250_000, hype: 0.25,
    lore: 'Grandpa\'s lucky lure, lost in 1966. Someone kept it very, very safe, and polished it.' },
];

// The checklist that walks you through the game.
// check(g) gets the game state; text may be a function of it.
export const OBJECTIVES = [
  { id: 'scoop', text: 'Scoop up lake water with Grandpa\'s mug', hint: 'Walk to the water\'s edge, look at it and click.' },
  { id: 'pour', text: 'Pour it into the Co-op trough by the tank', hint: 'Look at the trough and click. Dryburg pays for every litre.' },
  { id: 'earn', text: 'Earn $0.60 for a saucepan', hint: 'Keep going. Every litre counts. (Not much, but it counts.)' },
  { id: 'pan', text: 'Buy the saucepan from the catalog on the porch', hint: 'The catalog is on the porch table of the cabin. Press E.' },
  { id: 'bucket', text: 'Upgrade to a steel bucket', hint: 'Bigger container, bigger pay.' },
  { id: 'helper', text: 'Hire a helper from Dryburg', hint: 'Crew tab in the catalog. They carry water while you do.' },
  { id: 'pump', text: 'Buy a Bilge Buddy pump and place it in the lake', hint: 'Select it on your hotbar, aim at water and click.' },
  { id: 'cm', text: 'Lower Hollowmere by 5 cm', hint: 'More pumps! Watch the gauge post by the dock.' },
  { id: 'relic', text: 'Find something on the exposed lakebed', hint: 'Things show up as the shoreline moves. Press E to pick them up.' },
  { id: 'm1', text: 'Lower the lake by 1 metre', hint: 'Better pumps lift water from deeper.' },
  { id: 'island', text: "Climb to Grandpa's lookout on the island", hint: 'Once the lake is a metre down, you can walk out to the island, north-east across the lake.' },
  { id: 'bottling', text: 'Set up souvenir bottling', hint: 'Business tab. Hype from your discoveries makes bottles worth more.' },
  { id: 'm5', text: 'Lower the lake by 5 metres', hint: 'Watch for pumps that run aground, and keep boosters up to date.' },
  { id: 'wreck', text: 'Find the wreck of the S.S. Marigold', hint: 'Grandpa\'s notes say she sank on the north side.' },
  { id: 'plain', text: 'Uncover the lake floor (12 m down)', hint: 'The big flat bottom of the lake, all but the middle.' },
  { id: 'hollow', text: 'Drain the Hollow, the pit in the middle', hint: 'It goes down a long way. You will need serious lift.' },
  { id: 'bottom', text: 'Go down to the very bottom', hint: 'There is a ramp down the south-east side of the Hollow.' },
];

// Little messages from Dryburg at milestones.
export const MESSAGES = {
  start: ['Mayor Pike', 'Welcome to Hollowmere! Dryburg is bone dry. The Co-op pays 10¢ a litre, whatever you bring.'],
  firstPump: ['Pip, age 11', 'Your pump is so small. I love it.'],
  cm5: ['Mayor Pike', 'Five centimetres! At this rate, our grandchildren will see the bottom. Keep at it.'],
  m1: ['Dryburg Gazette', 'LOCAL HEIR DRAINS LAKE. "Grandpa was right," claims heir, without evidence.'],
  bottling: ['Tourist', 'Is this water really from the monster lake? I\'ll take twelve.'],
  m5: ['Dryburg Gazette', 'HOLLOWMERE DOWN 5 METRES. Tourists flock to "the most boring miracle in the county".'],
  plain: ['Mayor Pike', 'Okay. I admit it. Those footprints are hard to explain.'],
  hollow: ['Dryburg Gazette', 'THE HOLLOW: a pit in the middle of the lake. Locals swear they hear humming.'],
  m25: ['Pip, age 11', 'My mum says there is no monster. My mum has not seen the eggshell.'],
};

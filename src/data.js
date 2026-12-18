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
  { id: 'p7', name: 'Quarry Mole', flow: 6_500, lift: 58, cost: 60_000_000, color: 0xe8b923, site: 'quarry',
    desc: 'A tracked mining dredge on a steel pontoon. It was built to pump out mines, and it is not shy about it.' },
  { id: 'p8', name: 'Glacier Breaker', flow: 28_000, lift: 76, cost: 1_200_000_000, color: 0xd23b2f, site: 'tarn',
    desc: 'An icebreaker hull with a pump the size of a house inside. Heated, armoured and absurd.' },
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
    { cap: 800, speed: 4.4 },
    { cap: 2_500, speed: 5.2 },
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
  { id: 'crew5', cat: 'crew', name: 'Ore wagons for the crew', cost: 2_500_000, effect: { helperLvl: 5 }, req: { up: 'crew4', site: 'quarry' },
    desc: 'Old quarry ore wagons, scrubbed out. Each helper hauls 800 L a trip.' },
  { id: 'crew6', cat: 'crew', name: 'Snowcats for the crew', cost: 90_000_000, effect: { helperLvl: 6 }, req: { up: 'crew5', site: 'tarn' },
    desc: 'Little tracked snowcats with water tanks. 2,500 L a trip, and heated seats.' },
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
  { id: 'boost4', cat: 'pumping', name: 'Booster station Mk IV', cost: 4_000_000, effect: { lift: 12 }, req: { up: 'boost3', site: 'quarry' },
    desc: '+12 m of lift for every pump. Quarry-grade: it came with its own foreman.' },
  { id: 'hose4', cat: 'pumping', name: 'Ceramic impellers', cost: 9_000_000, effect: { hose: 1.3 }, req: { up: 'hose3', site: 'quarry' },
    desc: 'Granite grit can\'t chew through ceramic. All pumps move 30% more water.' },
  { id: 'boost5', cat: 'pumping', name: 'Booster station Mk V', cost: 150_000_000, effect: { lift: 16 }, req: { up: 'boost4', site: 'tarn' },
    desc: '+16 m of lift for every pump. It hums in a key that makes the ice nervous.' },
  { id: 'hose5', cat: 'pumping', name: 'Heated hoses', cost: 300_000_000, effect: { hose: 1.3 }, req: { up: 'hose4', site: 'tarn' },
    desc: 'No more slush in the lines. All pumps move 30% more water.' },
  // business
  { id: 'market1', cat: 'business', at: 'hollow', name: 'Dryburg farms contract', cost: 60, effect: { price: 1.5 },
    desc: 'The farmers outside Dryburg will pay 50% more per litre.' },
  { id: 'stand', cat: 'business', at: 'hollow', name: 'Roadside water stand', cost: 450, effect: { price: 1.3 }, req: { up: 'market1' },
    desc: 'Sell cups of lake water to passing drivers. 30% more per litre.' },
  { id: 'market2', cat: 'business', at: 'hollow', name: 'Pipeline to Dryburg', cost: 2_600, effect: { price: 2 }, req: { up: 'stand' },
    desc: 'A proper pipe to the town reservoir. Price per litre doubles.' },
  { id: 'bottle1', cat: 'business', at: 'hollow', name: 'Souvenir bottling table', cost: 1_500, effect: { bottler: 10 }, req: { relics: 2 },
    desc: 'Bottles 10 L/s as "Genuine Hollowmere Monster Water". Sells for 3× the price, boosted by hype.' },
  { id: 'deck', cat: 'business', at: 'hollow', name: 'Monster-watch deck', cost: 3_000, effect: { deck: 3 }, req: { relics: 3 },
    desc: 'A viewing deck for tourists. Tickets earn money every second, boosted by hype.' },
  { id: 'shack', cat: 'business', at: 'hollow', name: 'Lakeside snack shack', cost: 15_000, effect: { deck: 12 }, req: { up: 'deck' },
    desc: 'Hot dogs and lemonade for the monster-watchers. Tourists stay longer and spend more.' },
  { id: 'market3', cat: 'business', at: 'hollow', name: 'Regional water board', cost: 60_000, effect: { price: 2 }, req: { up: 'market2' },
    desc: 'Supply the whole valley. Price per litre doubles again.' },
  { id: 'bottle2', cat: 'business', at: 'hollow', name: 'Bottling line', cost: 30_000, effect: { bottler: 100 }, req: { up: 'bottle1' },
    desc: 'A real conveyor line. Bottles 100 L/s.' },
  { id: 'gift', cat: 'business', at: 'hollow', name: 'Gift shop', cost: 60_000, effect: { deck: 40 }, req: { up: 'deck' },
    desc: 'Plush monsters, snow globes, "I DRAINED HOLLOWMERE" shirts. Much more tourist money.' },
  { id: 'ads', cat: 'business', at: 'hollow', name: 'Radio advert', cost: 400_000, effect: { price: 1.3 }, req: { up: 'market3' },
    desc: '"Hollowmere water: as seen at the bottom of a lake." Buyers pay 30% more per litre.' },
  { id: 'bottle3', cat: 'business', at: 'hollow', name: 'Bottling plant', cost: 700_000, effect: { bottler: 600 }, req: { up: 'bottle2' },
    desc: 'A full plant. Bottles 600 L/s.' },
  { id: 'market4', cat: 'business', at: 'hollow', name: 'Export licence', cost: 1_500_000, effect: { price: 2.5 }, req: { up: 'market3' },
    desc: 'Hollowmere water, now shipped worldwide. Price per litre × 2.5.' },
  { id: 'museum', cat: 'business', at: 'hollow', name: 'Monster museum', cost: 1_200_000, effect: { deck: 300 }, req: { up: 'gift' },
    desc: 'Grandpa\'s notebooks behind glass. Tourists queue round the block.' },
  // Cinder Quarry's own buyers and visitors
  { id: 'qmarket1', cat: 'business', at: 'quarry', name: 'Ashby Water Board contract', cost: 60_000, effect: { price: 1.5 }, req: { site: 'quarry' },
    desc: 'Ashby signs up for every litre you can send. 50% more per litre.' },
  { id: 'qmarket2', cat: 'business', at: 'quarry', name: 'Ashby mineral water', cost: 1_600_000, effect: { price: 2 }, req: { up: 'qmarket1' },
    desc: 'Warm, fizzy and full of granite minerals. Price per litre doubles.' },
  { id: 'qbottle', cat: 'business', at: 'quarry', name: 'Hot-spring bottling', cost: 1_800_000, effect: { bottler: 1_500 }, req: { site: 'quarry', relics: 23 },
    desc: 'Bottles 1,500 L/s of "Cinder Spring Water". Hype from every discovery makes it sell.' },
  { id: 'qtours', cat: 'business', at: 'quarry', name: 'Quarry rim tours', cost: 900_000, effect: { deck: 400 }, req: { site: 'quarry' },
    desc: 'Guided walks along the benches. Hard hats included. Tourist money every second.' },
  { id: 'qcafe', cat: 'business', at: 'quarry', name: 'Miners\' cafe', cost: 12_000_000, effect: { deck: 2_500 }, req: { up: 'qtours' },
    desc: 'Pasties, coffee and a view of the drill. Tourists stay all day.' },
  { id: 'qmarket3', cat: 'business', at: 'quarry', name: 'Spa water franchise', cost: 22_000_000, effect: { price: 2 }, req: { up: 'qmarket2' },
    desc: 'Every spa in the country wants Ashby water. Price per litre doubles again.' },
  // Frostjaw Tarn's own buyers and visitors
  { id: 'tmarket1', cat: 'business', at: 'tarn', name: 'Hightop ice contract', cost: 4_000_000, effect: { price: 1.5 }, req: { site: 'tarn' },
    desc: 'The mountain towns buy glacier water by the tanker. 50% more per litre.' },
  { id: 'tmarket2', cat: 'business', at: 'tarn', name: 'Glacier water export', cost: 60_000_000, effect: { price: 2 }, req: { up: 'tmarket1' },
    desc: 'Ten-thousand-year-old water, flown out in fancy bottles. Price per litre doubles.' },
  { id: 'tbottle', cat: 'business', at: 'tarn', name: 'Glacier bottling works', cost: 90_000_000, effect: { bottler: 9_000 }, req: { site: 'tarn', relics: 36 },
    desc: 'Bottles 9,000 L/s. The bottles are shaped like little glaciers.' },
  { id: 'tcocoa', cat: 'business', at: 'tarn', name: 'Cocoa hut', cost: 9_000_000, effect: { deck: 1_800 }, req: { site: 'tarn' },
    desc: 'Grandpa\'s recipe, slightly less sweet. Skaters and monster-watchers queue in the snow.' },
  { id: 'tlodge', cat: 'business', at: 'tarn', name: 'Hightop ski lodge', cost: 60_000_000, effect: { deck: 6_000 }, req: { up: 'tcocoa' },
    desc: 'Skiing in the morning, monster-watching in the afternoon. The lodge is always full.' },
  { id: 'tmarket3', cat: 'business', at: 'tarn', name: 'Royal warrant', cost: 900_000_000, effect: { price: 2.5 }, req: { up: 'tmarket2' },
    desc: 'By appointment to several kings. Price per litre × 2.5.' },
];

// Springs, discoveries, goals and messages belong to each site: see sites.js.


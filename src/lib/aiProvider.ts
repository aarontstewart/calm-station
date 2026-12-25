import type {
  AIProvider,
  AITurnRequest,
  AITurnResponse,
  BuddyChoice,
  BuddySceneKey,
  EnergyLevel,
} from '../types/app';

const VALID_SCENE_KEYS: ReadonlySet<BuddySceneKey> = new Set([
  'pine-cabin',
  'snowy-path',
  'starry-night',
  'campfire',
  'owl',
  'vehicles',
  'space',
  'animals',
  'calm',
]);

interface FactEntry {
  id: string;
  title: string;
  sceneKey: BuddySceneKey;
  keywords: string[];
  /** 1 ultra-short calm sentence (too-loud) */
  short: string;
  /** 2 short calm sentences (medium) */
  medium: string;
  /** 2-3 calm gentle sentences (calm) */
  full: string;
  /** Extra-simple 1-sentence version for "Simpler" pill */
  simpler: string;
  /** Calm caption under title (2-4 words) */
  caption: string;
  /** Gentle hint / extra wonder detail */
  hint: string;
}

interface StoryNode {
  id: string;
  title: string;
  caption: string;
  sceneKey: BuddySceneKey;
  keywords: string[];
  short: string;
  medium: string;
  full: string;
  simpler: string;
  choices: [BuddyChoice, BuddyChoice];
}

interface TellMeEntry {
  id: string;
  title: string;
  caption: string;
  sceneKey: BuddySceneKey;
  keywords: string[];
  short: string;
  medium: string;
  full: string;
  simpler: string;
  hintText: string;
}

const VEHICLE_FACTS: FactEntry[] = [
  {
    id: 'veh-train',
    title: 'Freight Trains',
    caption: 'Heavy steel wheels',
    sceneKey: 'vehicles',
    keywords: ['train', 'trains', 'rail', 'track', 'locomotive', 'choo'],
    short: 'A freight train rolls smoothly on long steel tracks.',
    medium:
      'A freight train rolls smoothly on long steel tracks. One strong engine can pull over one hundred heavy cars.',
    full: 'A freight train rolls smoothly on long steel tracks across quiet hills and valleys. One strong diesel engine can pull over one hundred heavy cars at a steady pace. Steel wheels make very little friction, so heavy loads glide easily.',
    simpler: 'Long trains glide smoothly on shiny steel tracks.',
    hint: 'The smooth steel tracks help heavy trains roll without getting stuck.',
  },
  {
    id: 'veh-excavator',
    title: 'Excavators',
    caption: 'Strong digging arm',
    sceneKey: 'vehicles',
    keywords: ['excavator', 'digger', 'dig', 'truck', 'construction', 'scoop', 'dirt'],
    short: 'An excavator spins its cab all the way around to scoop dirt.',
    medium:
      'An excavator spins its cab all the way around to scoop dirt. Its wide metal tracks keep it steady on soft ground.',
    full: 'An excavator can spin its whole cab in a slow, full circle to scoop and pour dirt. Its wide metal tracks spread out the weight so it stays steady on soft mud or sand. Inside the arm, warm oil pushes pistons to lift heavy rocks gently.',
    simpler: 'An excavator has a long arm that scoops dirt and rocks.',
    hint: 'Wide tracks act like snowshoes so the heavy machine does not sink.',
  },
  {
    id: 'veh-firetruck',
    title: 'Fire Trucks',
    caption: 'Tall helper ladder',
    sceneKey: 'vehicles',
    keywords: ['fire', 'firetruck', 'ladder', 'hose', 'siren', 'engine'],
    short: 'A ladder fire truck carries a tall stair that reaches high roofs.',
    medium:
      'A ladder fire truck carries a tall metal ladder that reaches high roofs. It also holds big hoses and a tank of clean water.',
    full: 'A ladder fire truck carries a folding metal ladder that can stretch up to high roofs. Inside its side doors, tools and hoses stay neatly packed in their own spots. A steady pump pushes water up the hose whenever helpers need it.',
    simpler: 'A fire truck brings tall ladders and water to help people.',
    hint: 'Some big ladder trucks even have a second steering wheel in the back.',
  },
  {
    id: 'veh-submarine',
    title: 'Submarines',
    caption: 'Quiet deep dive',
    sceneKey: 'vehicles',
    keywords: ['submarine', 'sub', 'underwater', 'boat', 'ship', 'ocean', 'dive'],
    short: 'A submarine fills quiet tanks with seawater to sink gently.',
    medium:
      'A submarine fills special tanks with seawater so it can sink down slowly. To float back up, it pushes air into those tanks.',
    full: 'A submarine fills special side tanks with cool seawater so it can sink gently beneath the waves. When it is ready to rise, it pushes stored air into the tanks to float back up. Deep underwater, the ocean is dark, slow, and very quiet.',
    simpler: 'A submarine uses water and air tanks to dive and float.',
    hint: 'Heavy water makes it sink, and light air helps it float back up.',
  },
  {
    id: 'veh-tugboat',
    title: 'Tugboats',
    caption: 'Small strong boat',
    sceneKey: 'vehicles',
    keywords: ['tug', 'tugboat', 'boat', 'ship', 'harbor', 'water'],
    short: 'A tiny tugboat helps giant cargo ships park safely in the harbor.',
    medium:
      'A small tugboat has a mighty engine to guide giant ships into the dock. Thick rubber bumpers wrap around its sides like soft cushions.',
    full: 'A small tugboat carries a surprisingly strong engine inside its short hull. Thick rubber tires and bumpers line its sides so it can gently nudge giant ships into safe parking spots. Even huge ships need a calm helper in tight harbors.',
    simpler: 'A strong little tugboat gently nudges big ships to the dock.',
    hint: 'Rubber bumpers keep both boats safe and scratch-free when they touch.',
  },
  {
    id: 'veh-helicopter',
    title: 'Helicopters',
    caption: 'Spinning sky blades',
    sceneKey: 'vehicles',
    keywords: ['helicopter', 'copter', 'fly', 'plane', 'airplane', 'sky', 'rotor'],
    short: 'A helicopter lifts straight up without needing a long runway.',
    medium:
      'A helicopter lifts straight up into the air using long spinning blades. It can hover softly in one place like a dragonfly.',
    full: 'A helicopter lifts straight up from the ground using long wing-shaped blades on top. Because it does not need a long runway, it can land gently in small clearings or on rooftops. It can hover quietly in one spot, just like a dragonfly.',
    simpler: 'Spinning top blades lift a helicopter straight up in the sky.',
    hint: 'The tiny spinning blades on the tail keep the helicopter pointing straight.',
  },
  {
    id: 'veh-snowplow',
    title: 'Snowplows',
    caption: 'Clear winter roads',
    sceneKey: 'vehicles',
    keywords: ['snowplow', 'plow', 'snow', 'winter', 'truck', 'road'],
    short: 'A snowplow uses a curved front blade to curl snow off the road.',
    medium:
      'A snowplow pushes a wide curved blade to lift snow cleanly to the side. Many plows work at night while neighborhoods sleep.',
    full: 'A snowplow wears a wide curved blade on its front bumper that curls heavy snow gently off to the side. Many snowplows roll out in the quiet night hours while everyone is cozy indoors. By morning, the roads are clear and ready.',
    simpler: 'A curved blade on the front pushes snow gently off the road.',
    hint: 'Heavy weight in the back bed helps the plow tires grip slippery snow.',
  },
  {
    id: 'veh-bus',
    title: 'Electric Buses',
    caption: 'Quiet smooth ride',
    sceneKey: 'vehicles',
    keywords: ['bus', 'electric', 'car', 'van', 'wheel', 'ride'],
    short: 'An electric bus glides down the street with a soft, quiet hum.',
    medium:
      'An electric bus runs on big batteries instead of noisy fuel. When it slows down, its brakes gently send power back to the battery.',
    full: 'An electric city bus runs on large smooth batteries tucked under its floor or on its roof. Without a rumbling gas engine, it glides down the street with only a gentle hum. When it slows for a stop, the brakes even tuck energy back into the battery.',
    simpler: 'Electric buses run on batteries and make only a soft hum.',
    hint: 'Quiet batteries also help keep the street air fresh and clean.',
  },
];

const SPACE_FACTS: FactEntry[] = [
  {
    id: 'spc-moon',
    title: 'The Quiet Moon',
    caption: 'Soft silver dust',
    sceneKey: 'space',
    keywords: ['moon', 'crater', 'night', 'astronaut', 'footprint'],
    short: 'Footprints on the Moon stay there because there is no wind.',
    medium:
      'Footprints left on the Moon stay for a very long time because there is no wind or rain. The Moon dust feels as fine as soft flour.',
    full: 'Footprints left by astronauts on the Moon stay crisp for millions of years because there is no wind or rain to brush them away. The Moon is covered in soft gray dust made from tiny ancient rocks. It quietly orbits Earth every twenty-seven days.',
    simpler: 'There is no wind on the Moon, so footprints stay put.',
    hint: 'The Moon shines because sunlight bounces gently off its gray rock surface.',
  },
  {
    id: 'spc-saturn',
    title: "Saturn's Rings",
    caption: 'Icy glowing hoops',
    sceneKey: 'space',
    keywords: ['saturn', 'ring', 'rings', 'planet', 'ice'],
    short: "Saturn's wide rings are made of billions of sparkling ice chunks.",
    medium:
      "Saturn's rings are made of billions of pieces of clean ice and rock. Even though the rings are huge, they are surprisingly thin.",
    full: "Saturn's wide, calm rings are made of billions of floating chunks of ice and rock, from tiny grains of snow to house-sized boulders. Even though the rings stretch thousands of miles wide, they are thinner than a paper sheet compared to their size. They drift peacefully around the giant planet.",
    simpler: "Saturn's rings are made of floating ice and little rocks.",
    hint: 'Sunlight catches all those icy pieces, making the rings look bright through a telescope.',
  },
  {
    id: 'spc-rover',
    title: 'Mars Rovers',
    caption: 'Six steady wheels',
    sceneKey: 'space',
    keywords: ['rover', 'mars', 'robot', 'red', 'wheel', 'explore'],
    short: 'Rovers on Mars roll slowly on six strong metal wheels.',
    medium:
      'Rovers on Mars roll slowly across dusty hills on six strong metal wheels. They take quiet pictures of rocks and send them back to Earth.',
    full: 'Robotic rovers on Mars roll very slowly on six steady aluminum wheels that climb smoothly over little stones. They carry tiny cameras and scoops to study ancient dry riverbeds. Every day, they send quiet postcards of the rusty sky back to scientists on Earth.',
    simpler: 'Mars rovers are slow helper robots with six wheels and cameras.',
    hint: 'Rovers move slower than a walking turtle so they stay safe on bumpy rocks.',
  },
  {
    id: 'spc-rocket',
    title: 'Space Rockets',
    caption: 'Climbing to orbit',
    sceneKey: 'space',
    keywords: ['rocket', 'rockets', 'launch', 'ship', 'spaceship', 'blast'],
    short: 'A rocket carries its own oxygen because space has no air.',
    medium:
      'A rocket climbs high above the clouds to reach calm outer space. It carries its own oxygen tanks because space has no air.',
    full: 'A space rocket lifts smoothly up past the clouds into the quiet dark of orbit. Because outer space has no air to breathe or burn fuel, every rocket packs its own supply of liquid oxygen inside. Once it reaches orbit, the engines switch off and it floats in silence.',
    simpler: 'Rockets pack their own air tanks because outer space has none.',
    hint: 'In space there is no air to carry sound, so rockets glide in total silence.',
  },
  {
    id: 'spc-stars',
    title: 'Distant Stars',
    caption: 'Gentle night lights',
    sceneKey: 'space',
    keywords: ['star', 'stars', 'twinkle', 'sky', 'constellation', 'galaxy'],
    short: 'Every star in the night sky is a faraway sun glowing softly.',
    medium:
      'Every tiny star in the night sky is a giant sun very far away. Earth moving air makes stars look like they gently shimmer.',
    full: 'Every little star you see at night is actually a huge sun shining very far away across space. Stars shine steadily in space, and it is Earth soft blanket of air that makes them look like they gently shimmer. Some starlight travels for many years before reaching your eyes.',
    simpler: 'Stars are giant suns shining from very far away.',
    hint: 'The closest star to Earth is our own warm daytime Sun.',
  },
  {
    id: 'spc-station',
    title: 'Space Station',
    caption: 'Floating home lab',
    sceneKey: 'space',
    keywords: ['station', 'iss', 'astronaut', 'float', 'sleep'],
    short: 'Astronauts on the space station sleep in cozy floating sleeping bags.',
    medium:
      'Astronauts on the space station zip into cozy sleeping bags clipped to the wall. That way they do not gently drift around while resting.',
    full: 'High above Earth, astronauts live and work inside a quiet floating laboratory called the space station. At bedtime, they zip into soft sleeping bags clipped gently to the cabin wall so they do not float into a shelf. From their round window, they watch blue oceans drift by slowly.',
    simpler: 'Astronauts clip their sleeping bags to the wall so they stay cozy.',
    hint: 'In orbit, there is no up or down, so sleeping on the ceiling feels just like the floor.',
  },
  {
    id: 'spc-jupiter',
    title: 'Cloudy Jupiter',
    caption: 'Giant swirling clouds',
    sceneKey: 'space',
    keywords: ['jupiter', 'cloud', 'clouds', 'giant', 'gas', 'planet'],
    short: 'Jupiter is the biggest planet and is wrapped in thick colorful clouds.',
    medium:
      'Jupiter is the biggest planet in our solar system and has no solid ground. It is made of deep, swirling layers of soft gas and clouds.',
    full: 'Jupiter is the largest planet orbiting our Sun, big enough to hold over one thousand Earths inside. Instead of rocky ground, it is wrapped in deep stripes of pale cream, tan, and soft rust clouds. Dozens of small icy moons circle quietly around it.',
    simpler: 'Jupiter is a giant planet made of soft swirling clouds.',
    hint: 'Jupiter spins so smoothly and fast that one day there is only ten hours long.',
  },
  {
    id: 'spc-sun',
    title: 'Our Warm Sun',
    caption: 'Daytime star light',
    sceneKey: 'space',
    keywords: ['sun', 'sunlight', 'warm', 'day', 'light', 'earth'],
    short: 'Sunlight takes about eight peaceful minutes to reach Earth.',
    medium:
      'Sunlight travels across empty space for about eight minutes to warm our Earth. That steady light helps every green tree and flower grow.',
    full: 'Our Sun is a calm, steady star right in the middle of our solar system. Every beam of sunlight takes about eight minutes to glide across space and land softly on Earth. Its gentle warmth keeps oceans liquid and helps every tree grow.',
    simpler: 'Light from the Sun travels eight minutes to warm our Earth.',
    hint: 'When one side of Earth turns away from the Sun, it becomes cozy nighttime.',
  },
];

const ANIMAL_FACTS: FactEntry[] = [
  {
    id: 'ani-owl',
    title: 'Quiet Owls',
    caption: 'Soft silent wings',
    sceneKey: 'owl',
    keywords: ['owl', 'owls', 'bird', 'feather', 'wing', 'fly', 'night'],
    short: 'An owl has soft fringed feathers that let it fly in total silence.',
    medium:
      'An owl has special soft comb edges on its wing feathers so its flight makes almost no sound. It can turn its head far around to look quietly.',
    full: 'An owl has velvet-soft feathers with tiny comb edges that hush the air as it glides through the trees. Because its eyes look straight ahead, an owl can turn its head smoothly almost all the way around to watch the forest. Many owls rest snugly in tall pines during the day.',
    simpler: 'Soft wing feathers let an owl glide through the trees silently.',
    hint: 'Owls have big round eyes that gather tiny bits of moonlight in the dark.',
  },
  {
    id: 'ani-otter',
    title: 'Sea Otters',
    caption: 'Floating kelp nap',
    sceneKey: 'animals',
    keywords: ['otter', 'otters', 'sea', 'float', 'water', 'kelp', 'sleep'],
    short: 'Sea otters wrap up in soft kelp seaweed like a cozy blanket.',
    medium:
      'Sea otters float on their backs and wrap soft kelp around themselves to nap. Sometimes two otters hold paws so they do not drift apart.',
    full: 'Sea otters love to float calmly on their backs in cool ocean bays. Before a nap, an otter wraps long strands of soft kelp around its belly like a gentle seatbelt so the tide will not carry it away. Otters also have a tiny skin pocket under their arm to keep a favorite flat rock.',
    simpler: 'Sea otters float on their backs and wrap up in soft seaweed.',
    hint: 'Sea otters have the thickest, coziest fur of any animal to stay warm in cold water.',
  },
  {
    id: 'ani-cat',
    title: 'Purring Cats',
    caption: 'Calm soft rumble',
    sceneKey: 'animals',
    keywords: ['cat', 'cats', 'kitten', 'kitty', 'purr', 'pet', 'whisker'],
    short: 'A cat slow-blinks its eyes to show that it feels safe and calm.',
    medium:
      'A cat gives a slow, soft blink when it feels safe and relaxed. Its quiet purr vibrates at a steady rhythm that helps it settle down.',
    full: 'When a house cat feels completely safe and cozy, it narrows its eyes and gives a slow, gentle blink. A cat purrs with a steady, low rumble that actually helps soothe its own body while resting. Cats also use their sensitive whiskers to measure cozy hiding spots.',
    simpler: 'Cats give a slow blink when they feel safe and cozy.',
    hint: 'You can even slow-blink back at a sleepy cat to say things are peaceful.',
  },
  {
    id: 'ani-whale',
    title: 'Gentle Whales',
    caption: 'Slow ocean songs',
    sceneKey: 'animals',
    keywords: ['whale', 'whales', 'ocean', 'sing', 'song', 'swim', 'sea'],
    short: 'Humpback whales hum low, slow songs that travel miles underwater.',
    medium:
      'Humpback whales glide slowly through deep blue water and hum long, gentle songs. Their calm hums can carry for many miles across the sea.',
    full: 'Humpback whales glide smoothly through deep ocean currents with wide, graceful fins. They hum low, echoing songs that travel gently for miles through the cool water. When a whale comes up for air, it takes a big calm breath and dives slowly back down.',
    simpler: 'Whales glide slowly underwater and hum long, calm songs.',
    hint: 'Whales sleep with half their brain resting at a time while floating near the surface.',
  },
  {
    id: 'ani-tortoise',
    title: 'Giant Tortoises',
    caption: 'Unrushed steady walk',
    sceneKey: 'animals',
    keywords: ['tortoise', 'turtle', 'shell', 'slow', 'walk'],
    short: 'A giant tortoise walks slowly and takes long sunny naps.',
    medium:
      'A giant tortoise takes its time and never hurries anywhere. Some tortoises live peacefully for more than one hundred years.',
    full: 'A giant tortoise carries its strong domed shell everywhere it goes and never rushes a single step. After a quiet breakfast of crisp leaves and grass, it likes to rest in warm shade for hours. Moving slowly helps tortoises save energy and live for over a hundred years.',
    simpler: 'Tortoises move slowly, nap often, and live for a very long time.',
    hint: 'A tortoise shell is part of its skeleton, just like ribs.',
  },
  {
    id: 'ani-shark',
    title: 'Sleepy Sharks',
    caption: 'Calm deep cruiser',
    sceneKey: 'animals',
    keywords: ['shark', 'sharks', 'fish', 'fin', 'ocean', 'deep'],
    short: 'A Greenland shark swims slower than a person walking.',
    medium:
      'A Greenland shark cruises peacefully in cool deep water slower than a person walks. Nurse sharks even like to nap together on sandy ocean floors.',
    full: 'Not all sharks swim fast. The gentle Greenland shark glides through cold, quiet deep water slower than a calm walk. Another kind, called a nurse shark, likes to rest in cozy piles under sandy ledges during the day.',
    simpler: 'Some gentle sharks swim very slowly and nap on the sandy sea floor.',
    hint: 'Sharks do not have hard bones — their skeletons are made of bendy cartilage like your ear.',
  },
  {
    id: 'ani-fox',
    title: 'Cozy Foxes',
    caption: 'Fluffy warm tail',
    sceneKey: 'animals',
    keywords: ['fox', 'foxes', 'tail', 'forest', 'snow', 'woods'],
    short: 'A winter fox curls its fluffy tail over its nose like a warm scarf.',
    medium:
      'When snow falls in the woods, a red fox curls up and tucks its bushy tail right over its nose. The thick fur keeps its face warm and cozy.',
    full: 'When winter snow drifts through the pines, a red fox curls into a neat ball in a quiet hollow. It wraps its long, fluffy tail gently across its paws and nose like a soft wool scarf. Its warm coat lets it rest peacefully even on chilly nights.',
    simpler: 'A fox wraps its fluffy tail over its nose like a warm scarf.',
    hint: 'Foxes can hear tiny rustles even under a soft blanket of snow.',
  },
  {
    id: 'ani-elephant',
    title: 'Kind Elephants',
    caption: 'Quiet padded feet',
    sceneKey: 'animals',
    keywords: ['elephant', 'elephants', 'trunk', 'ear', 'big', 'foot', 'dog'],
    short: 'Elephants have soft cushions inside their feet so they walk very quietly.',
    medium:
      'Even though elephants are huge, soft pads inside their feet let them walk almost silently. They also cool off by flapping their wide ears gently.',
    full: 'Even though an elephant is the largest land animal, its big feet have built-in springy pads that cushion every step so it walks almost silently. Elephants use their clever trunks like gentle hands to pick a single blade of grass or spray cool dust for sunscreen. They stay close in calm family herds.',
    simpler: 'Soft pads in their feet help big elephants walk quietly.',
    hint: 'An elephant trunk has no bones at all, just thousands of soft bendy muscles.',
  },
];

const STORY_NODES: Record<string, StoryNode> = {
  'cabin-start': {
    id: 'cabin-start',
    title: 'Pine Cabin',
    caption: 'Warm evening window',
    sceneKey: 'pine-cabin',
    keywords: ['cabin', 'house', 'home', 'door', 'start', 'inside'],
    short: 'A warm pine cabin glows softly as slow snow falls outside.',
    medium:
      'You are inside a cozy pine cabin with a big window looking out at quiet trees. Soft snow drifts gently down outside, and a warm hearth crackles nearby.',
    full: 'You are in a quiet wooden pine cabin at dusk, where everything feels warm and unhurried. Outside the window, slow snowflakes float past the evergreen branches. You can step out onto the snowy path in warm boots, or stay beside the gentle fire.',
    simpler: 'The pine cabin is warm and quiet while snow falls outside.',
    choices: [
      {
        id: 'to-snowy-walk',
        label: 'Snowy Path',
        sceneKey: 'snowy-path',
        nextNodeId: 'snowy-walk',
      },
      {
        id: 'to-hearth-glow',
        label: 'Warm Fire',
        sceneKey: 'campfire',
        nextNodeId: 'hearth-glow',
      },
    ],
  },
  'snowy-walk': {
    id: 'snowy-walk',
    title: 'Snowy Path',
    caption: 'Soft quiet boots',
    sceneKey: 'snowy-path',
    keywords: ['snow', 'snowy', 'path', 'walk', 'trail', 'trees', 'pine'],
    short: 'Your boots make a soft crunch on the peaceful snowy trail.',
    medium:
      'You step onto the quiet snowy path between tall, sleepy pine trees. Each slow step makes a gentle crunch, and the air smells like fresh evergreens.',
    full: 'You walk slowly along the smooth snowy path lined with tall pine trees holding puffy pillows of snow. Everything in the forest is hush-quiet except the soft crunch of your boots. Up ahead, a branch rustles softly and the dark sky opens to tiny stars.',
    simpler: 'You walk slowly down a quiet trail in the soft snow.',
    choices: [
      {
        id: 'to-owl-branch',
        label: 'Spot Owl',
        sceneKey: 'owl',
        nextNodeId: 'owl-branch',
      },
      {
        id: 'to-star-meadow',
        label: 'Look Up',
        sceneKey: 'starry-night',
        nextNodeId: 'star-meadow',
      },
    ],
  },
  'hearth-glow': {
    id: 'hearth-glow',
    title: 'Warm Fire',
    caption: 'Soft amber glow',
    sceneKey: 'campfire',
    keywords: ['fire', 'campfire', 'warm', 'cocoa', 'hearth', 'crackling'],
    short: 'The small fire glows warm amber while you hold a cozy mug.',
    medium:
      'You sit on a soft rug beside the calm, glowing fire with a warm mug of cocoa. Tiny orange embers drift slowly like sleepy fireflies.',
    full: 'You settle onto a thick braided rug near the calm, steady fire with a warm mug between your hands. Soft amber light dances gently across the wooden beams of the room. Through the quiet window, you can watch the stars or listen for a sleepy owl.',
    simpler: 'The warm fire glows softly while you rest with a cozy mug.',
    choices: [
      {
        id: 'to-star-meadow',
        label: 'Watch Stars',
        sceneKey: 'starry-night',
        nextNodeId: 'star-meadow',
      },
      {
        id: 'to-owl-branch',
        label: 'Quiet Owl',
        sceneKey: 'owl',
        nextNodeId: 'owl-branch',
      },
    ],
  },
  'owl-branch': {
    id: 'owl-branch',
    title: 'Quiet Owl',
    caption: 'One slow blink',
    sceneKey: 'owl',
    keywords: ['owl', 'bird', 'branch', 'feather', 'blink'],
    short: 'A round gray owl sits on a pine branch and gives one slow blink.',
    medium:
      'Perched high on a snowy pine branch, a fluffy gray owl watches peacefully. It fluffs its warm feathers and gives you one calm, slow blink.',
    full: 'On a low pine branch dusted with snow sits a small gray owl with soft tufted feathers. It does not hurry or make a loud sound — it just settles its wings and gives one slow, calm blink. The whole woodland feels peaceful and safe.',
    simpler: 'A soft gray owl sits on a pine branch and blinks slowly.',
    choices: [
      {
        id: 'to-lantern-camp',
        label: 'Campfire',
        sceneKey: 'campfire',
        nextNodeId: 'lantern-camp',
      },
      {
        id: 'to-cozy-blanket',
        label: 'Pine Cabin',
        sceneKey: 'pine-cabin',
        nextNodeId: 'cozy-blanket',
      },
    ],
  },
  'star-meadow': {
    id: 'star-meadow',
    title: 'Starry Sky',
    caption: 'Slow silver dots',
    sceneKey: 'starry-night',
    keywords: ['star', 'stars', 'sky', 'night', 'moon', 'meadow'],
    short: 'Quiet silver stars shine gently above the dark pine trees.',
    medium:
      'In a peaceful open clearing, the deep evening sky sparkles with calm silver stars. A thin crescent moon rests smoothly above the treetops.',
    full: 'You pause in a quiet clearing where the wide night sky stretches overhead like a soft dark quilt. Gentle silver stars glow without rushing, and a curved crescent moon floats right above the pine ridge. A slow deep breath feels cool and calm here.',
    simpler: 'Calm silver stars and a quiet moon shine above the trees.',
    choices: [
      {
        id: 'to-cozy-blanket',
        label: 'Pine Cabin',
        sceneKey: 'pine-cabin',
        nextNodeId: 'cozy-blanket',
      },
      {
        id: 'to-lantern-camp',
        label: 'Campfire',
        sceneKey: 'campfire',
        nextNodeId: 'lantern-camp',
      },
    ],
  },
  'lantern-camp': {
    id: 'lantern-camp',
    title: 'Porch Fire',
    caption: 'Gentle evening hum',
    sceneKey: 'campfire',
    keywords: ['camp', 'campfire', 'porch', 'lantern', 'glow'],
    short: 'A small safe fire warms the stone ring outside the quiet cabin.',
    medium:
      'Beside the cabin porch, a small stone fire ring glows low and steady. Warm golden light rests on the wooden bench while night stays hush-quiet.',
    full: 'Just outside the pine cabin, a small safe fire glows low inside a ring of smooth gray stones. You rest on the cedar bench listening to the soft whisper of the breeze through the needles. Whenever you are ready, the warm cabin blanket or snowy trail is right here.',
    simpler: 'A small safe fire glows warmly by the quiet cabin porch.',
    choices: [
      {
        id: 'to-cozy-blanket',
        label: 'Rest Inside',
        sceneKey: 'pine-cabin',
        nextNodeId: 'cozy-blanket',
      },
      {
        id: 'to-snowy-walk',
        label: 'Snowy Path',
        sceneKey: 'snowy-path',
        nextNodeId: 'snowy-walk',
      },
    ],
  },
  'cozy-blanket': {
    id: 'cozy-blanket',
    title: 'Cozy Rest',
    caption: 'Soft wool blanket',
    sceneKey: 'pine-cabin',
    keywords: ['rest', 'blanket', 'sleep', 'cozy', 'calm', 'pillow'],
    short: 'Back inside the pine cabin, a soft wool blanket keeps everything cozy.',
    medium:
      'Back inside the warm cabin, a thick wool blanket drapes over the big armchair. The snow keeps falling silently outside while everything inside feels still.',
    full: 'Back inside the pine cabin, the wooden door latches with a soft click and a heavy wool blanket feels warm around your shoulders. Everything outside is quiet under a fresh layer of snow. You can rest right here, or wander back out whenever you want.',
    simpler: 'Inside the quiet cabin, a soft blanket keeps you warm and calm.',
    choices: [
      {
        id: 'to-snowy-walk',
        label: 'New Walk',
        sceneKey: 'snowy-path',
        nextNodeId: 'snowy-walk',
      },
      {
        id: 'to-star-meadow',
        label: 'Starry Sky',
        sceneKey: 'starry-night',
        nextNodeId: 'star-meadow',
      },
    ],
  },
};

const STORY_FRESH_STARTS = ['cabin-start', 'snowy-walk', 'star-meadow', 'hearth-glow'];

const TELL_ME_BANK: TellMeEntry[] = [
  {
    id: 'tm-riddle-moon',
    title: 'Sky Riddle',
    caption: 'Gentle guess',
    sceneKey: 'starry-night',
    keywords: ['moon', 'night', 'sky', 'round', 'silver'],
    short: 'I shine softly at night and change shape from a banana to a circle. What am I?',
    medium:
      'Here is a gentle riddle. I glow silver in the night sky and look round one week, then curved like a smile the next. What am I?',
    full: 'Here is a quiet sky riddle for you. I float gently above the trees at night, sometimes round like a smooth pebble and sometimes curved like a sleepy smile. You can guess or tap Hint whenever you want.',
    simpler: 'I glow softly in the night sky and look round or curved. What am I?',
    hintText: 'Hint: Look up after sunset — it is the quiet Moon!',
  },
  {
    id: 'tm-fact-clouds',
    title: 'Heavy Clouds',
    caption: 'Floating water drops',
    sceneKey: 'calm',
    keywords: ['cloud', 'clouds', 'rain', 'sky', 'float'],
    short: 'A fluffy white cloud floats gently even though it weighs as much as many elephants.',
    medium:
      'A big fluffy cloud can weigh as much as one hundred elephants. It floats smoothly because its tiny water droplets are spread far apart in the air.',
    full: 'Even though a puffy afternoon cloud looks light as cotton, all its tiny water droplets together can weigh as much as one hundred elephants. It floats smoothly across the sky because those tiny drops are spread out over a huge puff of warm air. Nature lifts heavy things very gently.',
    simpler: 'A fluffy cloud is made of tiny floating water drops.',
    hintText: 'Extra detail: Fog is simply a calm cloud that came down to rest near the ground.',
  },
  {
    id: 'tm-riddle-owl',
    title: 'Forest Riddle',
    caption: 'Quiet bird clue',
    sceneKey: 'owl',
    keywords: ['owl', 'bird', 'feather', 'trees', 'night'],
    short: 'I have big round eyes, soft silent wings, and I wake up at dusk. What am I?',
    medium:
      'Here is a calm forest riddle. I sit quietly in a pine tree, blink my big round eyes, and fly without making a sound. What am I?',
    full: 'Here is a cozy forest riddle. I nap in the daytime, wake up when the sky turns soft blue, and glide between pine trees on completely silent wings. What calm bird am I?',
    simpler: 'I sit in pine trees and fly with silent wings. What am I?',
    hintText: 'Hint: This quiet bird gives a soft hoo-hoo — it is an owl!',
  },
  {
    id: 'tm-fact-trees',
    title: 'Whispering Roots',
    caption: 'Connected forest',
    sceneKey: 'pine-cabin',
    keywords: ['tree', 'trees', 'forest', 'roots', 'pine', 'woods'],
    short: 'Tall forest trees share water and nutrients underground through tiny root helpers.',
    medium:
      'Under the quiet forest floor, tree roots connect with tiny soft threads. Big old trees actually share extra water and food with little baby trees nearby.',
    full: 'Beneath a quiet pine forest, tree roots stretch out and connect through tiny natural threads in the soil. Tall older trees can quietly share extra water and sugar with smaller seedlings growing in the shade. A forest is a calm team working underground.',
    simpler: 'Trees in a forest share water underground through their roots.',
    hintText: 'Extra detail: Pine needles stay green all winter so trees can catch soft winter sunlight.',
  },
  {
    id: 'tm-riddle-train',
    title: 'Track Riddle',
    caption: 'Rolling helper clue',
    sceneKey: 'vehicles',
    keywords: ['train', 'track', 'wheel', 'steel', 'cars'],
    short: 'I have many cars linked in a line and roll steadily on steel tracks. What am I?',
    medium:
      'Here is a rolling riddle. I link lots of cars together in one long line and glide smoothly along shiny steel rails. What am I?',
    full: 'Here is a steady rolling riddle. I do not drive on a street, I carry heavy boxes across hills and bridges, and my cars stay linked in one long calm line on steel tracks. What am I?',
    simpler: 'I roll in a long line on shiny steel tracks. What am I?',
    hintText: 'Hint: Clickety-clack along the rails — it is a train!',
  },
  {
    id: 'tm-fact-ocean',
    title: 'Ocean Tides',
    caption: 'Gentle water pull',
    sceneKey: 'calm',
    keywords: ['ocean', 'wave', 'waves', 'tide', 'water', 'sea'],
    short: 'The Moon gently pulls Earth oceans in and out twice every day.',
    medium:
      'Twice every day, the Moon gently pulls the ocean water higher up the beach, then lets it glide smoothly back out. We call this steady rhythm the tide.',
    full: 'Even from far away in space, the Moon gravity gives Earth oceans a soft, steady tug. Twice each day the water glides gently up the sand and then drifts calmly back out again. That slow breathing rhythm of the sea is called the tide.',
    simpler: 'The Moon gently pulls ocean water up and down the beach.',
    hintText: 'Extra detail: Small tide pools left behind hold tiny resting starfish and crabs.',
  },
  {
    id: 'tm-riddle-otter',
    title: 'Ocean Riddle',
    caption: 'Floating fur clue',
    sceneKey: 'animals',
    keywords: ['otter', 'sea', 'float', 'kelp', 'water'],
    short: 'I float on my back in the ocean and wrap up in seaweed to nap. What am I?',
    medium:
      'Here is a cozy ocean riddle. I have super thick fur, float gently on my back, and carry a favorite flat rock in a pocket under my arm. What am I?',
    full: 'Here is a peaceful sea riddle. I float comfortably on my back in cool waves, wrap soft kelp around myself like a blanket for naps, and sometimes hold paws with another swimmer. What am I?',
    simpler: 'I float on my back and wrap up in seaweed to nap. What am I?',
    hintText: 'Hint: This furry ocean swimmer loves kelp blankets — it is a sea otter!',
  },
  {
    id: 'tm-fact-firefly',
    title: 'Cool Firefly Light',
    caption: 'Soft summer lanterns',
    sceneKey: 'campfire',
    keywords: ['firefly', 'bug', 'light', 'lantern', 'glow', 'summer'],
    short: 'A firefly makes a gentle glow that stays completely cool to the touch.',
    medium:
      'Unlike a warm lightbulb, a firefly lantern stays completely cool. Fireflies blink slow patterns in the evening grass to say hello to each other.',
    full: 'A firefly tiny belly lantern makes a soft yellow-green light without making any heat at all. On warm summer evenings, fireflies drift lazily above the grass blinking calm, steady signals. Every species of firefly even has its own slow rhythm.',
    simpler: 'Fireflies glow with a tiny soft light that never gets hot.',
    hintText: 'Extra detail: Scientists call this cool natural glow bioluminescence.',
  },
];

const WRAP_UP_CLOSING =
  'One last cool fact, then we park our adventure until next time.';

const WRAP_UP_FACTS: Record<string, { fact: string; shortFact: string; sceneKey: BuddySceneKey }> = {
  vehicles: {
    fact: 'When a big passenger train finishes its day, it rolls slowly into a quiet roundhouse barn to rest until morning.',
    shortFact: 'Trains roll slowly into a quiet barn to rest at night.',
    sceneKey: 'vehicles',
  },
  space: {
    fact: 'Even while we rest, Earth spins smoothly and quietly through space like a slow, steady top.',
    shortFact: 'Earth spins smoothly and quietly through space all night.',
    sceneKey: 'starry-night',
  },
  animals: {
    fact: 'Sea otters tuck their paws up and float calmly on gentle water while they take a peaceful rest.',
    shortFact: 'Sea otters float calmly on gentle water while they rest.',
    sceneKey: 'animals',
  },
  default: {
    fact: 'Quiet owls tuck their heads softly into their warm feathers when it is time to rest.',
    shortFact: 'Quiet owls tuck gently into their warm feathers to rest.',
    sceneKey: 'calm',
  },
};

function selectByEnergy(
  item: { short: string; medium: string; full: string; simpler: string },
  energy: EnergyLevel,
  simpler?: boolean
): string {
  if (simpler) return item.simpler;
  switch (energy) {
    case 'too-loud':
      return item.short;
    case 'medium':
      return item.medium;
    case 'calm':
      return item.full;
  }
}

function normalizeWords(text?: string): string[] {
  if (!text) return [];
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
}

function matchFactByUtterance(utterance: string, preferredBank: FactEntry[]): FactEntry | null {
  const words = normalizeWords(utterance);
  if (words.length === 0) return null;

  const allBanks: FactEntry[] = [
    ...preferredBank,
    ...VEHICLE_FACTS,
    ...SPACE_FACTS,
    ...ANIMAL_FACTS,
  ];
  const seen = new Set<string>();
  const uniqueEntries: FactEntry[] = [];
  for (const entry of allBanks) {
    if (!seen.has(entry.id)) {
      seen.add(entry.id);
      uniqueEntries.push(entry);
    }
  }

  let best: FactEntry | null = null;
  let bestScore = 0;

  for (const entry of uniqueEntries) {
    let score = 0;
    for (const w of words) {
      for (const kw of entry.keywords) {
        if (w === kw) {
          score += 3;
        } else if (w.length >= 3 && (kw.includes(w) || w.includes(kw))) {
          score += 1;
        }
      }
    }
    if (score > bestScore) {
      bestScore = score;
      best = entry;
    }
  }

  return bestScore > 0 ? best : null;
}

function buildCustomTopicBank(topicLabel: string): FactEntry[] {
  const cleanLabel = topicLabel.trim() || 'Cool Things';
  const lower = cleanLabel.toLowerCase();

  // Check if a custom topic naturally aligns with dinosaurs, music, or bugs
  if (lower.includes('dino')) {
    return [
      {
        id: 'cust-dino-1',
        title: 'Gentle Giants',
        caption: cleanLabel,
        sceneKey: 'animals',
        keywords: ['dinosaur', 'dino', 'leaf', 'tall'],
        short: 'Long-necked dinosaurs stretched high to nibble soft leaves from treetops.',
        medium:
          'Long-necked dinosaurs like Brachiosaurus walked slowly through quiet forests. They reached high up to nibble soft green leaves from tall trees.',
        full: 'Giant plant-eating dinosaurs like Brachiosaurus took slow, steady steps through warm ancient forests. Their long necks worked like gentle cranes so they could nibble tender leaves high in the treetops. They spent most of their peaceful days grazing calmly.',
        simpler: 'Tall dinosaurs stretched their long necks to eat high leaves.',
        hint: 'Plant-eating dinosaurs swallowed smooth stones to help grind up tough leaves.',
      },
      {
        id: 'cust-dino-2',
        title: 'Armored Tails',
        caption: cleanLabel,
        sceneKey: 'animals',
        keywords: ['dinosaur', 'ankylosaurus', 'shell', 'tail'],
        short: 'Ankylosaurus wore bumpy armor plates like a prehistoric tortoise.',
        medium:
          'Ankylosaurus walked low to the ground wearing smooth bony armor across its back. It stayed safe and calm while munching low ferns.',
        full: 'Ankylosaurus was a sturdy, low-walking dinosaur covered in tough bony plates across its back, a bit like a giant tortoise. It stayed peaceful and unhurried while munching low ferns and soft bushes. Its heavy tail kept it balanced as it strolled.',
        simpler: 'Ankylosaurus had strong bumpy armor on its back like a turtle.',
        hint: 'Even Ankylosaurus eyelids had tiny protective bony plates.',
      },
      {
        id: 'cust-dino-3',
        title: 'Ancient Tracks',
        caption: cleanLabel,
        sceneKey: 'animals',
        keywords: ['footprint', 'fossil', 'stone', 'track'],
        short: 'Dinosaur footprints pressed into soft mud turned into stone over time.',
        medium:
          'When dinosaurs walked along muddy rivers long ago, their big footprints dried in the sun. Slowly, layers of sand turned those calm tracks into stone fossils.',
        full: 'Millions of years ago, dinosaurs strolled along quiet muddy riverbanks leaving deep footprints behind. Over a very long time, gentle layers of sand and silt covered them and turned them into stone fossils. Today scientists can measure how slowly they walked.',
        simpler: 'Old dinosaur footprints in mud slowly turned into stone.',
        hint: 'Fossil tracks show that many plant-eating dinosaurs walked together in calm herds.',
      },
    ];
  }

  return [
    {
      id: 'cust-1',
      title: cleanLabel,
      caption: 'Calm discovery',
      sceneKey: 'calm',
      keywords: normalizeWords(cleanLabel),
      short: `Exploring ${cleanLabel} starts with noticing one small detail at a time.`,
      medium: `Exploring ${cleanLabel} is fun when we take it slow and notice one detail at a time. Every part of ${cleanLabel} has a calm pattern you can spot.`,
      full: `Learning about ${cleanLabel} is a wonderful way to slow down and be curious. When we look closely at ${cleanLabel}, we notice quiet shapes, textures, and patterns that most people hurry right past. You can tap More for another calm thought.`,
      simpler: `We can look closely at ${cleanLabel}, one calm detail at a time.`,
      hint: `Picture your favorite part of ${cleanLabel} in your mind for a quiet moment.`,
    },
    {
      id: 'cust-2',
      title: `${cleanLabel} Patterns`,
      caption: 'Steady rhythm',
      sceneKey: 'calm',
      keywords: normalizeWords(cleanLabel),
      short: `Many things in ${cleanLabel} follow a smooth, repeating pattern.`,
      medium: `If you look closely at ${cleanLabel}, you can often find a steady, repeating pattern. Patterns help our brains feel calm and ready.`,
      full: `All around ${cleanLabel}, small pieces fit together in steady, repeating patterns. Scientists and builders love noticing how those parts work smoothly as a team. Noticing a calm pattern is like solving a cozy puzzle.`,
      simpler: `${cleanLabel} has calm, repeating patterns you can spot.`,
      hint: `Think about the shapes or colors you see most in ${cleanLabel}.`,
    },
    {
      id: 'cust-3',
      title: `${cleanLabel} Helpers`,
      caption: 'Curious minds',
      sceneKey: 'calm',
      keywords: normalizeWords(cleanLabel),
      short: `People all around the world study ${cleanLabel} with patient eyes.`,
      medium: `Curious learners all over the world spend quiet time studying ${cleanLabel}. Asking gentle questions is how every cool discovery begins.`,
      full: `People all around the world love spending peaceful afternoons learning more about ${cleanLabel}. Every neat fact we know started because someone paused, looked closely, and asked a gentle question. You can ask me about vehicles, space, or animals too.`,
      simpler: `Asking quiet questions helps people learn new things about ${cleanLabel}.`,
      hint: `You can tap Talk and name an animal, vehicle, or space thing anytime.`,
    },
    {
      id: 'cust-4',
      title: `Quiet ${cleanLabel}`,
      caption: 'Slow and steady',
      sceneKey: 'starry-night',
      keywords: normalizeWords(cleanLabel),
      short: `Taking your time with ${cleanLabel} lets you see the neatest details.`,
      medium: `Taking your time with ${cleanLabel} helps you notice cool things you might miss in a rush. Slow and steady is a great way to explore.`,
      full: `There is never any hurry when you are exploring ${cleanLabel}. Looking slowly gives your eyes and ears time to notice how small pieces fit together cleanly. Whenever you want a fresh idea, just tap New.`,
      simpler: `Going slow helps you spot cool details in ${cleanLabel}.`,
      hint: `Try tapping Cozy Story or Just Tell Me if you want a calm story next.`,
    },
  ];
}

function getFactsBank(topicId?: string, topicLabel?: string): FactEntry[] {
  if (topicId === 'vehicles') return VEHICLE_FACTS;
  if (topicId === 'space') return SPACE_FACTS;
  if (topicId === 'animals') return ANIMAL_FACTS;

  const lowerLabel = (topicLabel ?? '').toLowerCase();
  if (lowerLabel.includes('vehicle') || lowerLabel.includes('truck') || lowerLabel.includes('train')) {
    return VEHICLE_FACTS;
  }
  if (lowerLabel.includes('space') || lowerLabel.includes('planet') || lowerLabel.includes('star')) {
    return SPACE_FACTS;
  }
  if (lowerLabel.includes('animal') || lowerLabel.includes('pet') || lowerLabel.includes('wildlife')) {
    return ANIMAL_FACTS;
  }
  if (topicLabel && topicLabel.trim().length > 0) {
    return buildCustomTopicBank(topicLabel);
  }
  return VEHICLE_FACTS;
}

export class OfflineDemoProvider implements AIProvider {
  readonly id = 'offline' as const;

  async respond(request: AITurnRequest): Promise<AITurnResponse> {
    switch (request.mode) {
      case 'facts':
        return this.respondFacts(request);
      case 'story':
        return this.respondStory(request);
      case 'tell-me':
        return this.respondTellMe(request);
      case 'wrap-up':
        return this.respondWrapUp(request);
    }
  }

  private respondFacts(request: AITurnRequest): AITurnResponse {
    const bank = getFactsBank(request.topicId, request.topicLabel);
    const safeTurn = Math.max(0, Math.floor(request.turnIndex));
    const action = request.action ?? 'start';

    if (action === 'utterance' && request.userUtterance?.trim()) {
      const spoken = request.userUtterance.trim();
      const matched = matchFactByUtterance(spoken, bank);
      if (matched) {
        return {
          spokenText: selectByEnergy(matched, request.energy, false),
          displayTitle: matched.title,
          displayCaption: matched.caption,
          sceneKey: matched.sceneKey,
          hintText: matched.hint,
          source: 'offline',
        };
      }

      // Gentle calm acknowledgment when no direct keyword matched
      const fallbackEntry = bank[safeTurn % bank.length];
      const baseText = selectByEnergy(fallbackEntry, request.energy, false);
      const intro =
        request.energy === 'too-loud'
          ? baseText
          : `Good question. ${baseText}`;
      return {
        spokenText: intro,
        displayTitle: fallbackEntry.title,
        displayCaption: fallbackEntry.caption,
        sceneKey: fallbackEntry.sceneKey,
        hintText: fallbackEntry.hint,
        source: 'offline',
      };
    }

    if (action === 'again') {
      const idx = safeTurn % bank.length;
      const entry = bank[idx];
      const spokenText =
        request.previousText && request.previousText.trim().length > 0
          ? request.previousText.trim()
          : selectByEnergy(entry, request.energy, false);
      return {
        spokenText,
        displayTitle: entry.title,
        displayCaption: entry.caption,
        sceneKey: entry.sceneKey,
        hintText: entry.hint,
        source: 'offline',
      };
    }

    if (action === 'simpler') {
      const idx = safeTurn % bank.length;
      const entry = bank[idx];
      return {
        spokenText: selectByEnergy(entry, request.energy, true),
        displayTitle: entry.title,
        displayCaption: 'Simpler version',
        sceneKey: entry.sceneKey,
        hintText: entry.hint,
        source: 'offline',
      };
    }

    const index =
      action === 'new'
        ? (safeTurn + 2) % bank.length
        : safeTurn % bank.length;
    const entry = bank[index];

    return {
      spokenText: selectByEnergy(entry, request.energy, false),
      displayTitle: entry.title,
      displayCaption: entry.caption,
      sceneKey: entry.sceneKey,
      hintText: entry.hint,
      source: 'offline',
    };
  }

  private respondStory(request: AITurnRequest): AITurnResponse {
    const action = request.action ?? 'start';
    const currentId =
      request.storyNodeId && STORY_NODES[request.storyNodeId]
        ? request.storyNodeId
        : 'cabin-start';
    const currentNode = STORY_NODES[currentId];

    let targetNode: StoryNode = currentNode;

    if (action === 'start') {
      targetNode = STORY_NODES['cabin-start'];
    } else if (action === 'new') {
      const startId =
        STORY_FRESH_STARTS[
          Math.max(0, request.turnIndex) % STORY_FRESH_STARTS.length
        ];
      targetNode = STORY_NODES[startId] ?? STORY_NODES['cabin-start'];
    } else if (action === 'choice' && request.choiceId) {
      const chosen = currentNode.choices.find(
        (c) => c.id === request.choiceId || c.nextNodeId === request.choiceId
      );
      const nextId = chosen?.nextNodeId ?? request.choiceId;
      targetNode = STORY_NODES[nextId] ?? currentNode;
    } else if (action === 'more') {
      const nextId = currentNode.choices[0].nextNodeId ?? 'snowy-walk';
      targetNode = STORY_NODES[nextId] ?? STORY_NODES['snowy-walk'];
    } else if (action === 'utterance' && request.userUtterance?.trim()) {
      const words = normalizeWords(request.userUtterance);
      let matchedNode: StoryNode | null = null;
      for (const node of Object.values(STORY_NODES)) {
        if (
          words.some((w) =>
            node.keywords.some((kw) => w === kw || (w.length >= 3 && kw.includes(w)))
          )
        ) {
          matchedNode = node;
          break;
        }
      }
      if (matchedNode) {
        targetNode = matchedNode;
      } else {
        const nextId = currentNode.choices[0].nextNodeId ?? 'snowy-walk';
        targetNode = STORY_NODES[nextId] ?? currentNode;
      }
    }

    const isSimpler = action === 'simpler';
    const spokenText =
      action === 'again' && request.previousText?.trim()
        ? request.previousText.trim()
        : selectByEnergy(targetNode, request.energy, isSimpler);

    return {
      spokenText,
      displayTitle: targetNode.title,
      displayCaption: isSimpler ? 'Simpler version' : targetNode.caption,
      sceneKey: targetNode.sceneKey,
      choices: targetNode.choices,
      storyNodeId: targetNode.id,
      source: 'offline',
    };
  }

  private respondTellMe(request: AITurnRequest): AITurnResponse {
    const action = request.action ?? 'start';
    const safeTurn = Math.max(0, Math.floor(request.turnIndex));

    if (action === 'utterance' && request.userUtterance?.trim()) {
      const words = normalizeWords(request.userUtterance);
      const currentEntry = TELL_ME_BANK[safeTurn % TELL_ME_BANK.length];
      const matchesCurrent = words.some((w) =>
        currentEntry.keywords.some((kw) => w === kw || (w.length >= 3 && kw.includes(w)))
      );

      if (matchesCurrent) {
        const reply =
          request.energy === 'too-loud'
            ? `Nice thinking! ${currentEntry.hintText}`
            : `Great guess! ${currentEntry.hintText} Tap More for another quiet one.`;
        return {
          spokenText: reply,
          displayTitle: currentEntry.title,
          displayCaption: 'Warm guess',
          sceneKey: currentEntry.sceneKey,
          hintText: currentEntry.hintText,
          source: 'offline',
        };
      }

      // Check if they spoke about a different tell-me card
      const matchedOther = TELL_ME_BANK.find((item) =>
        words.some((w) => item.keywords.includes(w))
      );
      if (matchedOther) {
        return {
          spokenText: selectByEnergy(matchedOther, request.energy, false),
          displayTitle: matchedOther.title,
          displayCaption: matchedOther.caption,
          sceneKey: matchedOther.sceneKey,
          hintText: matchedOther.hintText,
          source: 'offline',
        };
      }

      // Always supportive, zero fail state
      return {
        spokenText:
          request.energy === 'too-loud'
            ? currentEntry.hintText
            : `Good try. ${currentEntry.hintText}`,
        displayTitle: currentEntry.title,
        displayCaption: 'Calm clue',
        sceneKey: currentEntry.sceneKey,
        hintText: currentEntry.hintText,
        source: 'offline',
      };
    }

    const idx =
      action === 'new'
        ? (safeTurn + 2) % TELL_ME_BANK.length
        : safeTurn % TELL_ME_BANK.length;
    const entry = TELL_ME_BANK[idx];

    if (action === 'again') {
      return {
        spokenText:
          request.previousText?.trim() ||
          selectByEnergy(entry, request.energy, false),
        displayTitle: entry.title,
        displayCaption: entry.caption,
        sceneKey: entry.sceneKey,
        hintText: entry.hintText,
        source: 'offline',
      };
    }

    if (action === 'simpler') {
      return {
        spokenText: selectByEnergy(entry, request.energy, true),
        displayTitle: entry.title,
        displayCaption: 'Simpler version',
        sceneKey: entry.sceneKey,
        hintText: entry.hintText,
        source: 'offline',
      };
    }

    if (action === 'hint') {
      return {
        spokenText: entry.hintText,
        displayTitle: entry.title,
        displayCaption: 'Calm hint',
        sceneKey: entry.sceneKey,
        hintText: entry.hintText,
        source: 'offline',
      };
    }

    return {
      spokenText: selectByEnergy(entry, request.energy, false),
      displayTitle: entry.title,
      displayCaption: entry.caption,
      sceneKey: entry.sceneKey,
      hintText: entry.hintText,
      source: 'offline',
    };
  }

  private respondWrapUp(request: AITurnRequest): AITurnResponse {
    const key =
      request.topicId && WRAP_UP_FACTS[request.topicId]
        ? request.topicId
        : 'default';
    const picked = WRAP_UP_FACTS[key];
    const factLine =
      request.energy === 'too-loud' ? picked.shortFact : picked.fact;

    return {
      spokenText: `${WRAP_UP_CLOSING} ${factLine}`,
      displayTitle: 'All Parked',
      displayCaption: 'See you next time',
      sceneKey: picked.sceneKey,
      isWrapUp: true,
      source: 'offline',
    };
  }
}

function isValidHttpUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function sanitizeChoice(raw: unknown): BuddyChoice | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  if (typeof obj.id !== 'string' || !obj.id.trim()) return null;
  if (typeof obj.label !== 'string' || !obj.label.trim()) return null;

  const sceneKey =
    typeof obj.sceneKey === 'string' &&
    VALID_SCENE_KEYS.has(obj.sceneKey as BuddySceneKey)
      ? (obj.sceneKey as BuddySceneKey)
      : undefined;

  return {
    id: obj.id.trim().slice(0, 64),
    label: obj.label.trim().slice(0, 32),
    iconKey: typeof obj.iconKey === 'string' ? obj.iconKey.slice(0, 32) : undefined,
    sceneKey,
    nextNodeId:
      typeof obj.nextNodeId === 'string' ? obj.nextNodeId.slice(0, 64) : undefined,
  };
}

function validateRemoteResponse(raw: unknown): AITurnResponse | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;

  if (typeof obj.spokenText !== 'string' || !obj.spokenText.trim()) {
    return null;
  }
  if (typeof obj.displayTitle !== 'string' || !obj.displayTitle.trim()) {
    return null;
  }

  const sceneKey: BuddySceneKey =
    typeof obj.sceneKey === 'string' &&
    VALID_SCENE_KEYS.has(obj.sceneKey as BuddySceneKey)
      ? (obj.sceneKey as BuddySceneKey)
      : 'calm';

  let choices: BuddyChoice[] | undefined;
  if (Array.isArray(obj.choices)) {
    const cleaned = obj.choices
      .map(sanitizeChoice)
      .filter((c): c is BuddyChoice => c !== null)
      .slice(0, 2);
    if (cleaned.length > 0) {
      choices = cleaned;
    }
  }

  return {
    spokenText: obj.spokenText.trim().slice(0, 600),
    displayTitle: obj.displayTitle.trim().slice(0, 64),
    displayCaption:
      typeof obj.displayCaption === 'string' && obj.displayCaption.trim()
        ? obj.displayCaption.trim().slice(0, 80)
        : undefined,
    sceneKey,
    choices,
    hintText:
      typeof obj.hintText === 'string' && obj.hintText.trim()
        ? obj.hintText.trim().slice(0, 300)
        : undefined,
    storyNodeId:
      typeof obj.storyNodeId === 'string' && obj.storyNodeId.trim()
        ? obj.storyNodeId.trim().slice(0, 64)
        : undefined,
    isWrapUp: typeof obj.isWrapUp === 'boolean' ? obj.isWrapUp : undefined,
    source: 'remote',
  };
}

function buildMinimalStatelessPayload(request: AITurnRequest): AITurnRequest {
  const payload: AITurnRequest = {
    mode: request.mode,
    energy: request.energy,
    turnIndex: request.turnIndex,
  };
  if (request.topicId) payload.topicId = request.topicId;
  if (request.topicLabel) payload.topicLabel = request.topicLabel;
  if (request.userUtterance) payload.userUtterance = request.userUtterance.slice(0, 200);
  if (request.choiceId) payload.choiceId = request.choiceId;
  if (request.action) payload.action = request.action;
  if (request.previousText) payload.previousText = request.previousText.slice(0, 400);
  if (request.storyNodeId) payload.storyNodeId = request.storyNodeId;
  return payload;
}

function resolveEnvProxyUrl(): string {
  const envVal = import.meta.env?.VITE_AI_PROXY_URL;
  return typeof envVal === 'string' ? envVal.trim() : '';
}

export class RemoteProxyProvider implements AIProvider {
  readonly id = 'remote' as const;
  private readonly endpointUrl: string;
  private readonly fallback = new OfflineDemoProvider();

  constructor(proxyUrl?: string) {
    const candidate = (proxyUrl ?? '').trim() || resolveEnvProxyUrl();
    this.endpointUrl = isValidHttpUrl(candidate) ? candidate : '';
  }

  async respond(request: AITurnRequest): Promise<AITurnResponse> {
    if (!this.endpointUrl) {
      return this.fallback.respond(request);
    }

    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      return this.fallback.respond(request);
    }

    const payload = buildMinimalStatelessPayload(request);

    let fallbackTimer: number | null = null;
    let signal: AbortSignal;

    if (typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function') {
      signal = AbortSignal.timeout(6000);
    } else {
      const controller = new AbortController();
      signal = controller.signal;
      if (typeof window !== 'undefined') {
        fallbackTimer = window.setTimeout(() => controller.abort(), 6000);
      }
    }

    try {
      const res = await fetch(this.endpointUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'omit',
        cache: 'no-store',
        body: JSON.stringify(payload),
        signal,
      });

      if (!res.ok) {
        return this.fallback.respond(request);
      }

      const data: unknown = await res.json();
      const validated = validateRemoteResponse(data);
      if (!validated) {
        return this.fallback.respond(request);
      }
      return validated;
    } catch {
      return this.fallback.respond(request);
    } finally {
      if (fallbackTimer !== null && typeof window !== 'undefined') {
        window.clearTimeout(fallbackTimer);
      }
    }
  }
}

export function createAIProvider(proxyUrl?: string): AIProvider {
  const configured = (proxyUrl ?? '').trim() || resolveEnvProxyUrl();
  if (configured && isValidHttpUrl(configured)) {
    return new RemoteProxyProvider(configured);
  }
  return new OfflineDemoProvider();
}

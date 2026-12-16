// Authoring helper: turns the compact rows below into data/questions/<topic>.json.
// Run: node scripts/author-content.mjs
// All questions here (and in content-food.mjs) are original (written for this project) and still need a human fact-check
// and native-speaker review of the Chinese before wide release (see docs/content-guidelines.md).
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { existsSync, readFileSync } from 'node:fs';
import { nb as nbBase } from './translations-nb.mjs';
import { minecraftRows, minecraftNb } from './content-minecraft.mjs';
const nb = { ...nbBase, ...minecraftNb };
import { foodRows, legacyImages, legacyCategories } from './content-food.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

// [topic, ageGroup, difficulty, [en statements], lieIndex, en explanation, [zh statements], zh explanation]
const rows = [
  // ---------- Ages 4-6 ----------
  ['animals', '4-6', 1, ['A cat says meow.', 'A cow says moo.', 'A dog says quack.'], 2,
    'Ducks say quack! Dogs say woof.',
    ['猫会喵喵叫。', '奶牛会哞哞叫。', '小狗会嘎嘎叫。'], '鸭子才会嘎嘎叫！小狗是汪汪叫。'],
  ['animals', '4-6', 1, ['Fish live in water.', 'Birds have feathers.', 'Elephants can fly with their ears.'], 2,
    'Elephants have big ears, but they cannot fly. Their ears help them stay cool.',
    ['鱼生活在水里。', '鸟有羽毛。', '大象可以用耳朵飞。'], '大象的耳朵很大，但是不会飞。大象用耳朵来散热。'],
  ['animals', '4-6', 1, ['Snakes have four legs.', 'Bees make honey.', 'Frogs start life as tadpoles.'], 0,
    'Snakes have no legs at all. They slide along the ground!',
    ['蛇有四条腿。', '蜜蜂会酿蜂蜜。', '青蛙小时候是蝌蚪。'], '蛇一条腿也没有，它们在地上滑行！'],
  ['animals', '4-6', 1, ['Lions live in the ocean.', 'A giraffe has a very long neck.', 'Penguins are birds.'], 0,
    'Lions live on land, in grasslands called savannas. Whales and fish live in the ocean.',
    ['狮子住在海里。', '长颈鹿的脖子很长。', '企鹅是鸟。'], '狮子住在陆地上的大草原。鲸鱼和鱼才住在海里。'],

  ['space', '4-6', 1, ['The Sun is cold.', 'The Sun is a star.', 'The Moon goes around the Earth.'], 0,
    'The Sun is a super hot star. It warms our Earth!',
    ['太阳是冰冷的。', '太阳是一颗星星。', '月亮绕着地球转。'], '太阳是一颗超级热的星星，它让地球变得暖和！'],
  ['space', '4-6', 1, ['The Moon is made of cheese.', 'Earth is a planet.', 'We can see stars at night.'], 0,
    'The Moon is made of rock and dust, not cheese.',
    ['月亮是奶酪做的。', '地球是一颗行星。', '晚上我们能看到星星。'], '月亮是岩石和尘土做的，不是奶酪。'],
  ['space', '4-6', 1, ['Astronauts travel in rockets.', 'People live on the Sun.', 'Earth is the planet we live on.'], 1,
    'The Sun is much too hot for anyone to live on. We live on planet Earth.',
    ['宇航员坐火箭旅行。', '人住在太阳上。', '地球是我们居住的星球。'], '太阳太热了，没有人能住在上面。我们住在地球上。'],
  ['space', '4-6', 1, ['A rocket can go up into the sky.', 'The Moon is bigger than the Sun.', 'Earth goes around the Sun.'], 1,
    'The Sun is much, much bigger. The Moon looks about the same size because it is so much closer to us.',
    ['火箭可以飞上天空。', '月亮比太阳大。', '地球绕着太阳转。'], '太阳要大得多。月亮看起来差不多大，是因为它离我们近得多。'],

  ['food-body', '4-6', 1, ['You hear with your ears.', 'You see with your eyes.', 'You smell with your knees.'], 2,
    'You smell with your nose! Your knees help you walk and bend.',
    ['你用耳朵听声音。', '你用眼睛看东西。', '你用膝盖闻气味。'], '你用鼻子闻气味！膝盖是帮你走路和弯腿的。'],
  ['food-body', '4-6', 1, ['Carrots grow in the ground.', 'Bread grows on trees.', 'Apples grow on trees.'], 1,
    'Bread is made from flour, which comes from a plant called wheat. Bakers bake it in an oven.',
    ['胡萝卜长在土里。', '面包长在树上。', '苹果长在树上。'], '面包是用面粉做的，面粉来自小麦。面包师傅用烤箱烤出面包。'],
  ['food-body', '4-6', 1, ['Your heart pumps blood.', 'Your teeth help you chew.', 'Your brain is in your foot.'], 2,
    'Your brain is inside your head. It helps you think and learn.',
    ['你的心脏把血液送到全身。', '牙齿帮你咀嚼食物。', '你的大脑在脚上。'], '大脑在你的头里面，帮你思考和学习。'],
  ['food-body', '4-6', 1, ['Drinking water is good for your body.', 'Fruits and vegetables help you grow strong.', 'Sweets are the best food to eat all day.'], 2,
    'Sweets are a fun treat, but your body needs lots of different foods to grow strong.',
    ['喝水对身体好。', '水果和蔬菜帮你长得强壮。', '糖果是最适合整天吃的食物。'], '糖果是好吃的小点心，但身体需要吃各种各样的食物才能长得强壮。'],

  // ---------- Ages 7-9 ----------
  ['animals', '7-9', 1, ['Octopuses have three hearts.', 'Sharks are mammals.', 'Butterflies taste with their feet.'], 1,
    'Sharks are fish, not mammals. Octopuses really do have three hearts!',
    ['章鱼有三颗心脏。', '鲨鱼是哺乳动物。', '蝴蝶用脚来尝味道。'], '鲨鱼是鱼类，不是哺乳动物。章鱼真的有三颗心脏！'],
  ['animals', '7-9', 1, ['A group of lions is called a pride.', 'Dolphins are mammals.', 'Spiders are insects.'], 2,
    'Spiders are arachnids. Insects have six legs, but spiders have eight.',
    ['一群狮子叫做狮群。', '海豚是哺乳动物。', '蜘蛛是昆虫。'], '蜘蛛属于蛛形动物。昆虫有六条腿，蜘蛛有八条腿。'],
  ['animals', '7-9', 1, ['Bats are birds.', 'Bats are the only mammals that can truly fly.', 'A baby kangaroo is called a joey.'], 0,
    'Bats are mammals. They have fur and feed their babies milk.',
    ['蝙蝠是鸟。', '蝙蝠是唯一真正会飞的哺乳动物。', '小袋鼠叫做“幼崽”（joey）。'], '蝙蝠是哺乳动物，它们有毛，还用奶水喂养宝宝。'],
  ['animals', '7-9', 2, ['A camel\'s hump is full of water.', 'A camel\'s hump stores fat.', 'Camels can live in hot deserts.'], 0,
    'The hump stores fat, which camels can use as energy when food is hard to find.',
    ['骆驼的驼峰里装满了水。', '骆驼的驼峰里储存着脂肪。', '骆驼可以生活在炎热的沙漠里。'], '驼峰里储存的是脂肪。找不到食物时，骆驼可以把脂肪当作能量。'],

  ['space', '7-9', 1, ['There are eight planets in our solar system.', 'Jupiter is the biggest planet.', 'Mars is the closest planet to the Sun.'], 2,
    'Mercury is the closest planet to the Sun. Mars is the fourth planet.',
    ['太阳系里有八颗行星。', '木星是最大的行星。', '火星是离太阳最近的行星。'], '离太阳最近的是水星。火星是第四颗行星。'],
  ['space', '7-9', 1, ['The Sun goes around the Earth.', 'Earth takes about one year to go around the Sun.', 'The Moon is made of rock.'], 0,
    'It is the other way around: Earth goes around the Sun. The Sun only looks like it moves across the sky because Earth spins.',
    ['太阳绕着地球转。', '地球绕太阳一圈大约需要一年。', '月亮是由岩石组成的。'], '其实是地球绕着太阳转。太阳看起来在天空移动，是因为地球在自转。'],
  ['space', '7-9', 2, ['Earth is the only planet that has a moon.', 'Jupiter has dozens of moons.', 'Saturn has rings.'], 0,
    'Many planets have moons. Mars has two small ones, and Jupiter and Saturn have lots!',
    ['地球是唯一有卫星的行星。', '木星有几十颗卫星。', '土星有光环。'], '很多行星都有卫星。火星有两颗小卫星，木星和土星有很多颗！'],
  ['space', '7-9', 2, ['Sunlight takes about 8 minutes to reach Earth.', 'The Sun is a star.', 'The Moon is farther away than the Sun.'], 2,
    'The Moon is our nearest neighbor in space. The Sun is about 400 times farther away.',
    ['阳光大约需要8分钟才能到达地球。', '太阳是一颗恒星。', '月亮比太阳离我们更远。'], '月亮是我们在太空中最近的邻居。太阳比月亮远大约400倍。'],

  ['dinosaurs', '7-9', 1, ['Tyrannosaurus rex had tiny arms for its big body.', 'Dinosaurs and humans lived at the same time.', 'Some dinosaurs had feathers.'], 1,
    'Dinosaurs died out about 66 million years ago. Humans appeared millions of years later.',
    ['霸王龙的手臂相对身体来说很小。', '恐龙和人类生活在同一个时代。', '有些恐龙身上长着羽毛。'], '恐龙大约在6600万年前灭绝，人类是几百万年前才出现的。'],
  ['dinosaurs', '7-9', 1, ['Birds are living relatives of dinosaurs.', 'Triceratops had three horns.', 'All dinosaurs lived in the ocean.'], 2,
    'Dinosaurs lived on land. The big swimming reptiles of that time were not dinosaurs.',
    ['鸟类是恐龙在今天的亲戚。', '三角龙长着三只角。', '所有恐龙都生活在海里。'], '恐龙生活在陆地上。当时在海里游的大型爬行动物并不是恐龙。'],
  ['dinosaurs', '7-9', 1, ['Dinosaurs were all as big as buildings.', 'Some dinosaurs were as small as a chicken.', 'Fossils are the remains or traces of ancient life.'], 0,
    'Dinosaurs came in many sizes. Some were tiny, and only some were giants.',
    ['所有恐龙都像大楼一样大。', '有些恐龙只有一只鸡那么小。', '化石是远古生物留下的遗骸或痕迹。'], '恐龙有各种各样的大小。有些很小，只有一部分是巨人。'],
  ['dinosaurs', '7-9', 1, ['Brachiosaurus ate plants.', 'Dinosaurs laid eggs.', 'Velociraptor was as big as a school bus.'], 2,
    'Velociraptor was about the size of a turkey, much smaller than movies show.',
    ['腕龙吃植物。', '恐龙会下蛋。', '伶盗龙像校车一样大。'], '伶盗龙大约只有一只火鸡那么大，比电影里的小多了。'],

  // ---------- Ages 10-12 ----------
  ['animals', '10-12', 2, ['A blue whale is the largest animal known to have ever lived.', 'Crows can recognize human faces.', 'Goldfish only have a three-second memory.'], 2,
    'Goldfish can remember things for months. Scientists have even trained them to respond to signals.',
    ['蓝鲸是已知曾经存在过的最大的动物。', '乌鸦能认出人的脸。', '金鱼只有三秒钟的记忆。'], '金鱼能记住事情好几个月。科学家甚至训练过它们对信号做出反应。'],
  ['animals', '10-12', 2, ['Axolotls can regrow lost limbs.', 'A snail has thousands of tiny teeth.', 'Ostriches bury their heads in the sand when scared.'], 2,
    'Ostriches do not do this. They run fast, or lie low on the ground, to avoid danger.',
    ['蝾螈（美西螈）可以重新长出失去的肢体。', '蜗牛有成千上万颗小牙齿。', '鸵鸟害怕时会把头埋进沙子里。'], '鸵鸟并不会这样做。它们会快速奔跑，或者趴在地上来躲避危险。'],
  ['animals', '10-12', 2, ['Koalas have fingerprints a lot like human ones.', 'A group of flamingos is called a flamboyance.', 'Bats are blind.'], 2,
    'Bats can see. Many also use echolocation, which is like using sound to "see" in the dark.',
    ['考拉的指纹和人类的很相似。', '一群火烈鸟叫做“flamboyance”（华丽之群）。', '蝙蝠是瞎的。'], '蝙蝠能看见东西。很多蝙蝠还会用回声定位，就像用声音在黑暗中“看”东西。'],
  ['animals', '10-12', 2, ['Octopus blood is blue.', 'A shrimp\'s heart is in its head area.', 'Penguins can fly short distances.'], 2,
    'Penguins cannot fly. Their wings work like flippers for swimming.',
    ['章鱼的血是蓝色的。', '虾的心脏位于头部区域。', '企鹅可以短距离飞行。'], '企鹅不会飞。它们的翅膀像鳍一样，用来游泳。'],

  ['space', '10-12', 2, ['A day on Venus is longer than a year on Venus.', 'Mars has the tallest volcano in our solar system.', 'The Sun is the largest star in the universe.'], 2,
    'The Sun is a medium-sized star. Some stars are hundreds of times wider.',
    ['金星上的一天比一年还长。', '火星上有太阳系里最高的火山。', '太阳是宇宙中最大的恒星。'], '太阳只是一颗中等大小的恒星，有些恒星比它宽几百倍。'],
  ['space', '10-12', 2, ['Sunlight takes about 8 minutes to reach Earth.', 'Jupiter\'s Great Red Spot is a giant storm.', 'The Moon has no gravity.'], 2,
    'The Moon does have gravity, but only about one sixth of Earth\'s. That is why astronauts bounce there.',
    ['阳光大约需要8分钟到达地球。', '木星的大红斑是一场巨大的风暴。', '月球没有引力。'], '月球有引力，只是大约只有地球的六分之一，所以宇航员在上面会蹦蹦跳跳。'],
  ['space', '10-12', 2, ['Saturn is so light for its size that it would float in a giant bathtub of water.', 'Mercury is the hottest planet because it is closest to the Sun.', 'Pluto is classified as a dwarf planet.'], 1,
    'Venus is the hottest planet. Its thick air traps heat like a blanket.',
    ['土星相对体积来说很轻，如果有个巨大的浴缸，它会浮在水面上。', '水星离太阳最近，所以它是最热的行星。', '冥王星被归类为矮行星。'], '最热的行星是金星。它厚厚的大气像毯子一样把热量锁住。'],
  ['space', '10-12', 2, ['Space is silent because sound needs air or something else to travel through.', 'Footprints on the Moon can last a very long time.', 'The Great Wall of China can be seen from the Moon.'], 2,
    'The Moon is about 384,000 km away. Nothing built by people can be seen from there with the naked eye.',
    ['太空是寂静的，因为声音需要空气或其他物质才能传播。', '月球上的脚印可以保留很长很长时间。', '在月球上可以看到中国的长城。'], '月球离我们大约38.4万公里，从那里用肉眼看不到任何人造建筑。'],

  ['science', '10-12', 2, ['Water expands when it freezes.', 'Sound travels faster than light.', 'Lightning can be hotter than the surface of the Sun.'], 1,
    'Light is much faster. That is why you see lightning before you hear the thunder.',
    ['水结冰时体积会膨胀。', '声音比光传播得快。', '闪电可以比太阳表面还热。'], '光要快得多。所以你总是先看到闪电，后听到雷声。'],
  ['science', '10-12', 2, ['Glass is made mainly from sand.', 'People only use 10% of their brains.', 'Honey can stay good to eat for a very long time.'], 1,
    'We use our whole brain. Different parts are busy with different jobs, even when we sleep.',
    ['玻璃主要是用沙子制成的。', '人只使用了大脑的10%。', '蜂蜜可以保存很长很长时间不变质。'], '我们用到的是整个大脑。即使在睡觉时，大脑的不同部分也在忙着做不同的事。'],
  ['science', '10-12', 2, ['A rainbow is sunlight split into colors.', 'Diamonds are made of carbon.', 'All metals stick to magnets.'], 2,
    'Only some metals, like iron, are magnetic. Aluminum and copper do not stick to magnets.',
    ['彩虹是阳光分散成的各种颜色。', '钻石是由碳构成的。', '所有金属都能被磁铁吸住。'], '只有像铁这样的一些金属有磁性。铝和铜不会被磁铁吸住。'],
  ['science', '10-12', 2, ['Adults have 206 bones.', 'Babies have fewer bones than adults.', 'Bones are alive and can heal themselves.'], 1,
    'Babies have around 270 to 300 bones. Some of them join together as they grow.',
    ['成年人有206块骨头。', '婴儿的骨头比成年人少。', '骨头是活的，可以自己愈合。'], '婴儿大约有270到300块骨头，长大过程中有些骨头会长在一起。'],

  // ---------- Ages 13+ ----------
  ['animals', '13+', 3, ['Tardigrades can survive in the vacuum of space.', 'Wombats produce cube-shaped droppings.', 'Hippos are the closest living relatives of horses.'], 2,
    'Hippos\' closest living relatives are whales and dolphins, which share a common ancestor with them.',
    ['缓步动物（水熊虫）能在太空真空中存活。', '袋熊会排出方块形的粪便。', '河马是马现存最近的亲戚。'], '河马现存最近的亲戚是鲸和海豚，它们有共同的祖先。'],
  ['animals', '13+', 3, ['Tiger stripes are on their skin as well as their fur.', 'Sharks are older than trees.', 'Humans are the only animals that use tools.'], 2,
    'Crows, otters, chimpanzees, and many other animals use tools too.',
    ['老虎的条纹不只在毛上，皮肤上也有。', '鲨鱼比树木出现得更早。', '人类是唯一会使用工具的动物。'], '乌鸦、海獭、黑猩猩和许多其他动物也会使用工具。'],
  ['animals', '13+', 3, ['Dolphins use signature whistles that work like names.', 'A flamingo\'s pink color comes from its diet.', 'Bulls charge at the color red because it makes them angry.'], 2,
    'Bulls are not triggered by red. They react to the movement of the cape.',
    ['海豚会用“签名哨声”，作用就像名字。', '火烈鸟的粉红色来自它们的食物。', '公牛冲向红色是因为红色让它们生气。'], '让公牛冲过去的不是红色，而是斗篷的晃动。'],
  ['animals', '13+', 3, ['A cheetah cannot roar.', 'Giraffes have seven neck bones, just like humans.', 'All sharks must keep swimming or they will suffocate.'], 2,
    'Some sharks can rest on the sea floor and pump water over their gills.',
    ['猎豹不会吼叫。', '长颈鹿和人类一样，都有七块颈椎骨。', '所有鲨鱼都必须不停游动，否则会窒息。'], '有些鲨鱼可以停在海底休息，并让水流过自己的鳃。'],

  ['space', '13+', 3, ['A teaspoon of neutron star material would weigh billions of tons.', 'A year on Mercury is shorter than 100 Earth days.', 'The Sun shines by burning fuel with oxygen, like a campfire.'], 2,
    'The Sun shines through nuclear fusion, which turns hydrogen into helium. There is no oxygen fire.',
    ['一茶匙中子星物质的重量可达数十亿吨。', '水星上的一年不到100个地球日。', '太阳像篝火一样，靠氧气燃烧燃料来发光。'], '太阳靠核聚变发光，它把氢变成氦，并不是用氧气燃烧。'],
  ['space', '13+', 3, ['The Milky Way is a galaxy.', 'If the Sun became a black hole of the same mass, Earth would be pulled in.', 'Light from some stars we see tonight left them thousands of years ago.'], 1,
    'The black hole would have the same gravity as the Sun, so Earth would keep orbiting. It would just be dark and cold.',
    ['银河系是一个星系。', '如果太阳变成质量相同的黑洞，地球会被吸进去。', '今晚我们看到的一些星光，是几千年前从恒星出发的。'], '黑洞的引力和太阳一样，所以地球会继续绕着它转，只是会变得又暗又冷。'],
  ['space', '13+', 3, ['Venus spins in the opposite direction to most planets.', 'Jupiter has more than twice the mass of all other planets combined.', 'Saturn is the only planet with rings.'], 2,
    'Jupiter, Uranus, and Neptune have rings too. Saturn\'s are just the biggest and brightest.',
    ['金星的自转方向与大多数行星相反。', '木星的质量是其他所有行星总和的两倍多。', '土星是唯一有光环的行星。'], '木星、天王星和海王星也有光环，只是土星的最大最亮。'],
  ['space', '13+', 3, ['Astronauts grow slightly taller in space.', 'On the Moon you would weigh about one sixth of your Earth weight.', 'There is no gravity on the International Space Station.'], 2,
    'Gravity there is still about 90% as strong as on Earth. Astronauts float because they are in constant free fall around Earth.',
    ['宇航员在太空中会稍微长高一点。', '在月球上，你的体重大约只有地球上的六分之一。', '国际空间站里没有重力。'], '那里的重力仍然有地面的约90%。宇航员会漂浮，是因为他们一直在绕着地球做自由落体运动。'],

  ['science', '13+', 3, ['Bananas are slightly radioactive.', 'Hot water always freezes faster than cold water.', 'Sound cannot travel through a vacuum.'], 1,
    'Sometimes hot water freezes faster, but not always. It depends on many things, so "always" is wrong.',
    ['香蕉有轻微的放射性。', '热水总是比冷水结冰更快。', '声音不能在真空中传播。'], '有时热水确实结冰更快，但并不总是这样。这取决于很多条件，所以“总是”是错的。'],
  ['science', '13+', 3, ['Light behaves like both a wave and a particle.', 'Humans have more than five senses.', 'Lightning never strikes the same place twice.'], 2,
    'Lightning often strikes the same place again. The Empire State Building is hit about 20 times a year.',
    ['光既有波的性质，也有粒子的性质。', '人类的感觉不止五种。', '闪电从不会击中同一个地方两次。'], '闪电经常会再次击中同一个地方。帝国大厦每年大约被击中20次。'],
  ['science', '13+', 3, ['Antibiotics kill viruses.', 'Vaccines train the immune system.', 'DNA carries genetic instructions.'], 0,
    'Antibiotics work on bacteria, not viruses. That is why they do not help with colds or flu.',
    ['抗生素能杀死病毒。', '疫苗能训练免疫系统。', 'DNA携带遗传信息。'], '抗生素对付的是细菌，不是病毒，所以对感冒和流感没有效果。'],
  ['science', '13+', 3, ['Glass slowly flows like a liquid, so old windows are thicker at the bottom.', 'Water is made of hydrogen and oxygen.', 'Absolute zero is the lowest possible temperature.'], 0,
    'Glass is a solid. Old window panes were uneven because of how they were made, not because they flowed.',
    ['玻璃像液体一样缓慢流动，所以老窗户的下半部分更厚。', '水由氢和氧组成。', '绝对零度是可能的最低温度。'], '玻璃是固体。老窗玻璃厚薄不均是制作方式造成的，并不是它在流动。'],
];

const byTopic = {};
const add = (topic, ageGroup, difficulty, statements, lieIndex, explanation, zhStatements, zhExplanation, images, categories, nbInline) => {
  const list = (byTopic[topic] ??= []);
  const id = `${topic}-${String(list.length + 1).padStart(4, '0')}`;
  const q = {
    id, topic, ageGroup, statements, lieIndex, explanation, difficulty,
    images: images ?? legacyImages[id],
    ...((categories ?? legacyCategories[id]) ? { categories: categories ?? legacyCategories[id] } : {}),
    reviewStatus: 'approved',
    origin: 'original',
    translations: { 'zh-Hans': { statements: zhStatements, explanation: zhExplanation } },
  };
  const nbText = nbInline ?? (nb[id] && { statements: nb[id][0], explanation: nb[id][1] });
  if (!nbText) throw new Error('No Norwegian translation for ' + id);
  q.translations.nb = nbText;
  if (!q.images) throw new Error('No pictures for ' + id);
  list.push(q);
};
for (const row of [...rows, ...foodRows, ...minecraftRows]) add(...row);
// Bulk questions written in scripts/content-src/<topic>.json (see docs/content-authoring-brief.md).
let rowCount = rows.length + foodRows.length + minecraftRows.length;
const bulkTopics = new Set([...Object.keys(byTopic), 'pokemon']);
for (const topic of bulkTopics) {
  const src = join(root, 'scripts', 'content-src', topic + '.json');
  if (!existsSync(src)) continue;
  for (const q of JSON.parse(readFileSync(src, 'utf8'))) {
    add(topic, q.age, q.d, q.s, q.lie, q.x, q.zh, q.zx, q.img, q.cats, { statements: q.nb, explanation: q.nx });
    rowCount++;
  }
}

mkdirSync(join(root, 'data', 'questions'), { recursive: true });
for (const [topic, list] of Object.entries(byTopic)) {
  // one question per line keeps files small and diffs readable
  writeFileSync(join(root, 'data', 'questions', `${topic}.json`), '[\n' + list.map((q) => JSON.stringify(q)).join(',\n') + '\n]\n');
}
console.log(`Wrote ${rowCount} questions across ${Object.keys(byTopic).length} topics.`);

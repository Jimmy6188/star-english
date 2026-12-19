/* ============================================================
 * 星际求知号 - 英语每日小短文扩充包（2026-12-19，r37–r56 共 20 篇）
 * 与现有 36 篇同格式：{ id, title, emoji, level, text, gloss, zh, notes, qs }
 *   qs = 2 道判断（judge，ans 为 true/false）+ 2 道选词填空（cloze，3 个选项，正确项在下标 0）
 * 难度配比：四上同步 6 篇 / 五年级 8 篇 / 五年级·科学 4 篇 / 六年级 2 篇
 * 挂载：data.js 之后 push 进 ENGLISH_READINGS
 * ============================================================ */

const ENGLISH_READINGS_PLUS = [
  {
    id: 'r37', title: 'Table Tennis with Dad', emoji: '🏓', level: '四上同步',
    text: 'Sam plays table tennis with his dad every Saturday. Dad says, "Watch the ball, not your hands!" At first, Sam misses the ball again and again. Then he stops talking and watches carefully. Now he can hit the ball ten times in a row. Dad claps and says, "Well done, Sam!"',
    gloss: 'misses 没接住 · in a row 连续 · claps 鼓掌',
    zh: '萨姆每个星期六都和爸爸打乒乓球。爸爸说："看球，别看手！"一开始，萨姆一次又一次地没接住球。后来他不再说话，认真地盯着球。现在他能连续接住十个球了。爸爸鼓掌说："萨姆，好样的！"',
    notes: [
      { w: 'table tennis', zh: '乒乓球' },
      { w: 'Watch the ball, not your hands!', zh: '看球，别看手（not 表示"而不是"）' },
      { w: 'again and again', zh: '一次又一次' },
      { w: 'in a row', zh: '连续地' },
      { w: 'Well done, Sam!', zh: '好样的，萨姆！（Well done! 干得漂亮）' }
    ],
    qs: [
      { kind: 'judge', q: 'Sam plays table tennis with his dad on Sunday.', ans: false },
      { kind: 'judge', q: 'Sam can hit the ball ten times in a row.', ans: true },
      { kind: 'cloze', q: 'Dad says, "____ the ball, not your hands!"', opts: ['Watch', 'Eat', 'Sleep'], ans: 0 },
      { kind: 'cloze', q: 'Now he can ____ the ball ten times in a row.', opts: ['hit', 'cut', 'let'], ans: 0 }
    ]
  },
  {
    id: 'r38', title: 'The Slow Tortoise', emoji: '🐢', level: '四上同步',
    text: 'Tom has a little tortoise. It walks very slowly, but it never stops. One day, Tom puts an apple on the other side of the room. The tortoise walks for a long time. At last, it gets there and eats the apple. Tom laughs and says, "You are slow, but you never give up!"',
    gloss: 'slowly 慢慢地 · give up 放弃',
    zh: '汤姆有一只小乌龟。它走得很慢，但从不停止。有一天，汤姆把一个苹果放在房间另一头。乌龟走了很长时间，终于走到了那里，吃到了苹果。汤姆笑着说："你很慢，可是你从不放弃！"',
    notes: [
      { w: 'slowly', zh: '慢慢地（slow + ly 变成副词）' },
      { w: 'the other side of', zh: '……的另一边' },
      { w: 'at last', zh: '最后；终于' },
      { w: 'give up', zh: '放弃' }
    ],
    qs: [
      { kind: 'judge', q: 'The tortoise walks very fast.', ans: false },
      { kind: 'judge', q: 'The tortoise eats the apple at last.', ans: true },
      { kind: 'cloze', q: 'It walks very ____, but it never stops.', opts: ['slowly', 'loudly', 'happily'], ans: 0 },
      { kind: 'cloze', q: '"You are slow, but you never ____!"', opts: ['give up', 'wake up', 'get up'], ans: 0 }
    ]
  },
  {
    id: 'r39', title: 'A Picture of the Sea', emoji: '🖍️', level: '四上同步',
    text: 'In art class, Miss Fang asks the children to draw a picture of the sea. Amy draws a big blue sea, a red boat and three white birds. She also draws a yellow sun in the sky. Miss Fang looks at the picture and says, "What a nice picture! I can almost hear the waves."',
    gloss: 'waves 波浪 · almost 几乎',
    zh: '美术课上，方老师让孩子们画一幅大海的图画。艾米画了一片蓝色的大海、一条红色的小船和三只白色的海鸟。她还在天空中画了一个黄色的太阳。方老师看着这幅画说："多美的画啊！我几乎能听见海浪的声音了。"',
    notes: [
      { w: 'asks the children to draw', zh: '让孩子们画（ask sb. to do sth. 请某人做某事）' },
      { w: 'What a nice picture!', zh: '多美的画啊！（What a + 名词，构成感叹句）' },
      { w: 'almost', zh: '几乎；差不多' },
      { w: 'waves', zh: '波浪' }
    ],
    qs: [
      { kind: 'judge', q: 'Amy draws a picture of a park.', ans: false },
      { kind: 'judge', q: 'Miss Fang likes the picture.', ans: true },
      { kind: 'cloze', q: 'Amy draws a big blue sea, a red ____ and three white birds.', opts: ['boat', 'coat', 'goat'], ans: 0 },
      { kind: 'cloze', q: '"What a nice picture! I can ____ hear the waves."', opts: ['almost', 'always', 'again'], ans: 0 }
    ]
  },
  {
    id: 'r40', title: 'A New School Bag', emoji: '🎒', level: '四上同步',
    text: 'Ben has an old and small school bag. Today Mum buys him a new one. It is green, with a picture of a rocket on it. It has four pockets. Ben puts his books, his pencil case and his water bottle in it. "Now everything has its own home," he says. He is very happy.',
    gloss: 'pockets 口袋 · own 自己的',
    zh: '本的书包又旧又小。今天妈妈给他买了一个新的。书包是绿色的，上面有一幅火箭的图案，还有四个口袋。本把书、铅笔盒和水壶放了进去。他说："现在每样东西都有自己的家了。"他非常开心。',
    notes: [
      { w: 'buys him a new one', zh: '给他买了一个新的（buy sb. sth. 给某人买某物）' },
      { w: 'a picture of a rocket', zh: '一幅火箭的图案' },
      { w: 'pockets', zh: '口袋' },
      { w: 'everything has its own home', zh: '每样东西都有自己的家（own 自己的）' }
    ],
    qs: [
      { kind: 'judge', q: 'The new school bag is red.', ans: false },
      { kind: 'judge', q: 'The new school bag has four pockets.', ans: true },
      { kind: 'cloze', q: 'Today Mum ____ him a new one.', opts: ['buys', 'teaches', 'catches'], ans: 0 },
      { kind: 'cloze', q: '"Now everything has its ____ home," he says.', opts: ['own', 'old', 'open'], ans: 0 }
    ]
  },
  {
    id: 'r41', title: 'The Ice Cream Truck', emoji: '🍦', level: '四上同步',
    text: 'It is very hot today. Lily hears music outside. "The ice cream truck is here!" she shouts. She runs out with her little brother. Lily chooses a chocolate ice cream. Her brother chooses a strawberry one. They sit under a big tree and eat together. "Nothing is better than ice cream on a hot day!" says Lily.',
    gloss: 'chooses 选择 · strawberry 草莓 · nothing 没有什么',
    zh: '今天非常热。莉莉听到外面有音乐声。"冰淇淋车来了！"她大声喊。她和弟弟一起跑了出去。莉莉选了一个巧克力冰淇淋，弟弟选了一个草莓的。他们坐在一棵大树下一起吃。莉莉说："大热天里，没有什么比冰淇淋更棒了！"',
    notes: [
      { w: 'ice cream truck', zh: '冰淇淋车' },
      { w: 'chooses', zh: '选择（choose 的第三人称单数）' },
      { w: 'strawberry', zh: '草莓' },
      { w: 'Nothing is better than ...', zh: '没有什么比……更好' }
    ],
    qs: [
      { kind: 'judge', q: 'Lily chooses a strawberry ice cream.', ans: false },
      { kind: 'judge', q: 'They eat ice cream under a big tree.', ans: true },
      { kind: 'cloze', q: '"The ice cream ____ is here!" she shouts.', opts: ['truck', 'duck', 'clock'], ans: 0 },
      { kind: 'cloze', q: 'Her brother chooses a ____ one.', opts: ['strawberry', 'carrot', 'potato'], ans: 0 }
    ]
  },
  {
    id: 'r42', title: 'A Book about Dinosaurs', emoji: '🦕', level: '四上同步',
    text: 'Jack likes dinosaurs very much. After school, he goes to the school library. He finds a thick book about dinosaurs. There are many pictures in it. Some dinosaurs are as big as a bus, and some are as small as a chicken. Jack reads the book for an hour. "Dinosaurs are amazing!" he says.',
    gloss: 'thick 厚的 · amazing 令人惊奇的 · as ... as 和……一样',
    zh: '杰克非常喜欢恐龙。放学后，他去学校图书馆，找到了一本关于恐龙的厚厚的书。书里有许多图片。有些恐龙像公共汽车一样大，有些像鸡一样小。杰克读了一个小时。他说："恐龙真是太神奇了！"',
    notes: [
      { w: 'a thick book', zh: '一本厚书' },
      { w: 'as big as a bus', zh: '和公共汽车一样大（as ... as 和……一样）' },
      { w: 'for an hour', zh: '长达一小时' },
      { w: 'amazing', zh: '令人惊奇的；神奇的' }
    ],
    qs: [
      { kind: 'judge', q: 'Jack finds a thin book about dinosaurs.', ans: false },
      { kind: 'judge', q: 'Some dinosaurs are as small as a chicken.', ans: true },
      { kind: 'cloze', q: 'He finds a ____ book about dinosaurs.', opts: ['thick', 'sick', 'quick'], ans: 0 },
      { kind: 'cloze', q: 'Some dinosaurs are as ____ as a bus.', opts: ['big', 'sad', 'shy'], ans: 0 }
    ]
  },
  {
    id: 'r43', title: 'Climbing the Hill', emoji: '⛰️', level: '五年级',
    text: 'Last Sunday, Kate and her family climbed the Green Hill. The path was long and hard. Kate wanted to stop many times, but her dad said, "Take a short rest, then keep going." When they got to the top, they could see the whole town below. "It was worth it!" said Kate.',
    gloss: 'path 小路 · top 顶部 · worth it 值得',
    zh: '上个星期天，凯特一家去爬青山。山路又长又难走。凯特很多次都想停下来，但爸爸说："休息一小会儿，然后继续走。"当他们到达山顶时，可以看到山下的整个小镇。凯特说："这一切都值得！"',
    notes: [
      { w: 'climbed', zh: '爬（climb 的过去式）' },
      { w: 'keep going', zh: '继续走；继续前进' },
      { w: 'the whole town', zh: '整个小镇（whole 整个的）' },
      { w: 'It was worth it!', zh: '真值得！' }
    ],
    qs: [
      { kind: 'judge', q: 'Kate climbed the hill with her friends.', ans: false },
      { kind: 'judge', q: 'They could see the whole town from the top.', ans: true },
      { kind: 'cloze', q: 'The ____ was long and hard.', opts: ['path', 'bath', 'math'], ans: 0 },
      { kind: 'cloze', q: '"Take a short rest, then keep ____."', opts: ['going', 'doing', 'singing'], ans: 0 }
    ]
  },
  {
    id: 'r44', title: 'On the Ice', emoji: '⛸️', level: '五年级',
    text: 'It was Leo\'s first time on the ice. He held the wall and moved very slowly. "Don\'t look down. Look in front of you," said his cousin. Leo let go of the wall and fell down three times. But he stood up every time. At the end of the day, he could skate all by himself.',
    gloss: 'held 扶住（hold 的过去式）· let go of 松开 · stood up 站起来',
    zh: '这是利奥第一次上冰。他扶着墙，慢慢地移动。"别看下面，看你的前方。"表哥说。利奥松开墙，摔了三次，但他每次都站了起来。这一天结束时，他已经能自己滑冰了。',
    notes: [
      { w: 'first time', zh: '第一次' },
      { w: 'held the wall', zh: '扶着墙（hold → held，过去式）' },
      { w: 'let go of', zh: '松开；放开' },
      { w: 'all by himself', zh: '完全靠他自己' }
    ],
    qs: [
      { kind: 'judge', q: 'Leo held the wall and moved very fast.', ans: false },
      { kind: 'judge', q: 'Leo fell down three times but stood up every time.', ans: true },
      { kind: 'cloze', q: 'Leo ____ go of the wall and fell down three times.', opts: ['let', 'put', 'cut'], ans: 0 },
      { kind: 'cloze', q: 'At the end of the day, he could ____ all by himself.', opts: ['skate', 'write', 'sleep'], ans: 0 }
    ]
  },
  {
    id: 'r45', title: 'The Busy Bees', emoji: '🐝', level: '五年级',
    text: 'Grandpa keeps bees behind his house. In spring, the bees fly from flower to flower. They take a sweet juice called nectar back to their home. Inside, they turn the nectar into honey. "Bees work hard all summer," says Grandpa. "And they help flowers grow, too." Every autumn, Grandpa gives us a jar of honey.',
    gloss: 'nectar 花蜜 · honey 蜂蜜 · jar 罐子',
    zh: '爷爷在房子后面养蜜蜂。春天，蜜蜂在花丛中飞来飞去，把一种叫"花蜜"的甜汁带回它们的家。它们在蜂巢里把花蜜变成蜂蜜。爷爷说："蜜蜂整个夏天都很辛苦，它们还能帮助花朵生长。"每年秋天，爷爷都会送我们一罐蜂蜜。',
    notes: [
      { w: 'keeps bees', zh: '养蜜蜂（keep 饲养）' },
      { w: 'from flower to flower', zh: '从一朵花到另一朵花' },
      { w: 'nectar', zh: '花蜜' },
      { w: 'turn ... into ...', zh: '把……变成……' }
    ],
    qs: [
      { kind: 'judge', q: 'The bees turn nectar into honey.', ans: true },
      { kind: 'judge', q: 'Grandpa keeps bees in front of his house.', ans: false },
      { kind: 'cloze', q: 'They take a sweet juice called ____ back to their home.', opts: ['nectar', 'sugar', 'milk'], ans: 0 },
      { kind: 'cloze', q: 'Every autumn, Grandpa gives us a ____ of honey.', opts: ['jar', 'car', 'bag'], ans: 0 }
    ]
  },
  {
    id: 'r46', title: 'Fishing with Grandpa', emoji: '🎣', level: '五年级',
    text: 'Ming went fishing with Grandpa by the river. They sat quietly for a long time, but no fish came. Ming wanted to shout. "Be quiet. Fish are afraid of loud noises," Grandpa said softly. Soon Ming felt something pulling his line. He pulled it up. It was a big fish! Grandpa smiled and said, "Waiting is part of fishing."',
    gloss: 'quietly 安静地 · pulled 拉 · be afraid of 害怕',
    zh: '小明和爷爷到河边钓鱼。他们安静地坐了很久，可是一条鱼也没来。小明想大声说话。爷爷轻声说："安静点，鱼害怕大的响声。"不久，小明感觉到有什么东西在拉他的鱼线，他把它拉了上来——是一条大鱼！爷爷笑着说："等待也是钓鱼的一部分。"',
    notes: [
      { w: 'by the river', zh: '在河边' },
      { w: 'sat quietly', zh: '安静地坐着' },
      { w: 'are afraid of', zh: '害怕……' },
      { w: 'Waiting is part of fishing.', zh: '等待是钓鱼的一部分。' }
    ],
    qs: [
      { kind: 'judge', q: 'Ming shouted at the river.', ans: false },
      { kind: 'judge', q: 'Ming caught a big fish at last.', ans: true },
      { kind: 'cloze', q: '"Be quiet. Fish are ____ of loud noises," Grandpa said.', opts: ['afraid', 'full', 'proud'], ans: 0 },
      { kind: 'cloze', q: 'Soon Ming felt something ____ his line.', opts: ['pulling', 'painting', 'counting'], ans: 0 }
    ]
  },
  {
    id: 'r47', title: 'The Old Tree', emoji: '🌳', level: '五年级',
    text: 'There is an old tree in our school. It is more than one hundred years old. Its branches are long, and its leaves are green in summer. Birds build their nests in it. On hot days, we read books under it. "This tree was here before our school was built," says our teacher. We all love this old tree.',
    gloss: 'branches 树枝 · nests 鸟窝 · was built 被建造',
    zh: '我们学校里有一棵老树，已经有一百多岁了。它的枝条很长，夏天叶子绿绿的。鸟儿在树上搭窝。天热的时候，我们在树下读书。老师说："这棵树在我们学校建起来之前就在这里了。"我们都喜爱这棵老树。',
    notes: [
      { w: 'more than one hundred years old', zh: '一百多岁' },
      { w: 'branches', zh: '树枝' },
      { w: 'build their nests', zh: '搭窝（nest 鸟窝）' },
      { w: 'before our school was built', zh: '在我们学校建成之前' }
    ],
    qs: [
      { kind: 'judge', q: 'The old tree is more than one hundred years old.', ans: true },
      { kind: 'judge', q: 'Birds build their nests under the tree.', ans: false },
      { kind: 'cloze', q: 'On hot days, we read books ____ it.', opts: ['under', 'over', 'into'], ans: 0 },
      { kind: 'cloze', q: 'Birds build their ____ in it.', opts: ['nests', 'noses', 'nets'], ans: 0 }
    ]
  },
  {
    id: 'r48', title: 'Taking Photos', emoji: '📷', level: '五年级',
    text: 'Eric wants to be a photographer. He takes his camera to the park every weekend. He waits a long time for a bird to fly by. "Click!" He gets a great photo. His mum asks, "Why do you like taking photos?" Eric answers, "Because a photo can keep a happy moment for ever."',
    gloss: 'photographer 摄影师 · moment 瞬间 · for ever 永远',
    zh: '埃里克想成为一名摄影师。他每个周末都带着相机去公园。他等了很久，才有一只鸟飞过。"咔嚓！"他拍到了一张很棒的照片。妈妈问他："你为什么喜欢拍照？"埃里克回答："因为照片可以永远留住一个快乐的瞬间。"',
    notes: [
      { w: 'photographer', zh: '摄影师' },
      { w: 'fly by', zh: '飞过' },
      { w: 'Why do you ...? Because ...', zh: '为什么……？因为……' },
      { w: 'for ever', zh: '永远（也可写成 forever）' }
    ],
    qs: [
      { kind: 'judge', q: 'Eric takes photos in the zoo.', ans: false },
      { kind: 'judge', q: 'A photo can keep a happy moment for ever.', ans: true },
      { kind: 'cloze', q: 'Eric wants to be a ____.', opts: ['photographer', 'farmer', 'driver'], ans: 0 },
      { kind: 'cloze', q: 'He waits a long time for a ____ to fly by.', opts: ['bird', 'train', 'ball'], ans: 0 }
    ]
  },
  {
    id: 'r49', title: 'At the Cinema', emoji: '🎬', level: '五年级',
    text: 'Amy and her cousin went to see a film last night. The film was about a clever dog. They bought popcorn and found their seats. Just as the film started, Amy\'s phone rang. She felt sorry and turned it off quickly. "Next time, remember to turn it off before the film," her cousin said.',
    gloss: 'popcorn 爆米花 · rang 响起（ring 的过去式）· turned off 关掉',
    zh: '昨晚艾米和表姐去看电影。电影讲的是一只聪明的狗。她们买了爆米花，找到了座位。电影刚开始，艾米的手机就响了。她很抱歉，赶紧把它关掉。表姐说："下次记得在电影开始前把它关掉。"',
    notes: [
      { w: 'went to see a film', zh: '去看电影' },
      { w: 'popcorn', zh: '爆米花' },
      { w: 'turned it off', zh: '把它关掉（turn off 关掉）' },
      { w: 'remember to do sth.', zh: '记得去做某事' }
    ],
    qs: [
      { kind: 'judge', q: 'The film was about a clever cat.', ans: false },
      { kind: 'judge', q: 'Amy turned off her phone when it rang.', ans: true },
      { kind: 'cloze', q: 'They bought ____ and found their seats.', opts: ['popcorn', 'porridge', 'pencils'], ans: 0 },
      { kind: 'cloze', q: '"Next time, ____ to turn it off before the film."', opts: ['remember', 'forget', 'refuse'], ans: 0 }
    ]
  },
  {
    id: 'r50', title: 'The Sunflower on the Balcony', emoji: '🌻', level: '五年级',
    text: 'Mia planted a sunflower seed in a pot on the balcony. She watered it every morning. Ten days later, a small green leaf came out. Day by day, the plant grew taller and taller. In summer, a big yellow flower opened. It always turned to face the sun. "It looks like a little sun on our balcony!" Mia said.',
    gloss: 'planted 种植 · balcony 阳台 · day by day 一天天地',
    zh: '米亚在阳台的花盆里种下了一粒向日葵种子，每天早晨都给它浇水。十天后，一片小绿叶冒了出来。植物一天天越长越高。夏天，一朵大大的黄花开了，总是朝着太阳。米亚说："它就像我们阳台上的一个小太阳！"',
    notes: [
      { w: 'planted a seed', zh: '种下一粒种子' },
      { w: 'came out', zh: '冒出来' },
      { w: 'taller and taller', zh: '越来越高（比较级 + and + 比较级）' },
      { w: 'turn to face the sun', zh: '转向太阳；朝向太阳' }
    ],
    qs: [
      { kind: 'judge', q: 'Mia planted the seed in the garden.', ans: false },
      { kind: 'judge', q: 'The flower always turned to face the sun.', ans: true },
      { kind: 'cloze', q: 'Day by day, the plant grew taller and ____.', opts: ['taller', 'smaller', 'shorter'], ans: 0 },
      { kind: 'cloze', q: 'In summer, a big ____ flower opened.', opts: ['yellow', 'blue', 'black'], ans: 0 }
    ]
  },
  {
    id: 'r51', title: 'Melting Ice', emoji: '🧊', level: '五年级 · 科学',
    text: 'Anna took two ice cubes out of the fridge. She put one on a plate in the sun and the other on a plate in the fridge. After twenty minutes, the ice in the sun became water, but the ice in the fridge was still hard. "Ice melts when it gets warm," Anna wrote in her science notebook. "The warmer it is, the faster it melts."',
    gloss: 'ice cubes 冰块 · melts 融化 · the warmer ..., the faster ... 越……越……',
    zh: '安娜从冰箱里拿出两块冰。她把一块放在太阳下的盘子里，另一块放在冰箱里的盘子上。二十分钟后，太阳下的冰变成了水，而冰箱里的冰仍然很硬。安娜在科学笔记本上写道："冰受热就会融化，越暖和，化得越快。"',
    notes: [
      { w: 'ice cubes', zh: '小冰块' },
      { w: 'melt', zh: '融化' },
      { w: 'still', zh: '仍然' },
      { w: 'The warmer it is, the faster it melts.', zh: '越暖和化得越快（the + 比较级，the + 比较级：越……越……）' }
    ],
    qs: [
      { kind: 'judge', q: 'Both ice cubes became water after twenty minutes.', ans: false },
      { kind: 'judge', q: 'Ice melts when it gets warm.', ans: true },
      { kind: 'cloze', q: 'The ice in the sun became ____, but the ice in the fridge was still hard.', opts: ['water', 'stone', 'snow'], ans: 0 },
      { kind: 'cloze', q: '"The warmer it is, the ____ it melts."', opts: ['faster', 'slower', 'colder'], ans: 0 }
    ]
  },
  {
    id: 'r52', title: 'How a Rainbow Forms', emoji: '🌈', level: '五年级 · 科学',
    text: 'It rained in the morning. When the rain stopped, the sun came out. May saw a rainbow in the sky. "Where does it come from?" she asked. Dad said, "Sunlight has many colours inside. When it passes through small raindrops in the air, the colours spread out. That makes a rainbow." May looked carefully and found seven colours.',
    gloss: 'raindrops 雨点 · pass through 穿过 · spread out 散开',
    zh: '早上下过雨。雨停后，太阳出来了。梅在天空中看到一道彩虹。"它是从哪儿来的？"她问。爸爸说："阳光里藏着许多颜色。当阳光穿过空气中的小雨滴时，颜色就散开了，这就形成了彩虹。"梅仔细看，找到了七种颜色。',
    notes: [
      { w: 'come out', zh: '出来（这里指太阳出来）' },
      { w: 'sunlight', zh: '阳光' },
      { w: 'pass through', zh: '穿过' },
      { w: 'spread out', zh: '散开；展开' }
    ],
    qs: [
      { kind: 'judge', q: 'May saw a rainbow when it was raining hard.', ans: false },
      { kind: 'judge', q: 'Sunlight has many colours inside.', ans: true },
      { kind: 'cloze', q: 'When it ____ through small raindrops in the air, the colours spread out.', opts: ['passes', 'jumps', 'sleeps'], ans: 0 },
      { kind: 'cloze', q: 'May looked carefully and found ____ colours.', opts: ['seven', 'eleven', 'zero'], ans: 0 }
    ]
  },
  {
    id: 'r53', title: 'The Sleeping Seeds', emoji: '🌱', level: '五年级 · 科学',
    text: 'Ben planted some bean seeds in a box. For five days, nothing happened. "The seeds are dead," he said. Mum smiled and said, "Be patient. Seeds are like sleeping babies. They need water, warmth and time." On the sixth day, a tiny green sprout came out of the soil. Ben jumped with joy.',
    gloss: 'seeds 种子 · warmth 温暖 · sprout 嫩芽',
    zh: '本在一个盒子里种了几粒豆子。五天过去了，什么也没发生。"种子死了。"他说。妈妈笑着说："要有耐心。种子就像睡着的小宝宝，它们需要水分、温暖和时间。"第六天，一棵小小的绿芽从土里钻了出来。本高兴得跳了起来。',
    notes: [
      { w: 'nothing happened', zh: '什么也没发生' },
      { w: 'be patient', zh: '要有耐心' },
      { w: 'warmth', zh: '温暖（warm 的名词形式）' },
      { w: 'jumped with joy', zh: '高兴得跳起来' }
    ],
    qs: [
      { kind: 'judge', q: 'Something happened on the first day.', ans: false },
      { kind: 'judge', q: 'Seeds need water, warmth and time.', ans: true },
      { kind: 'cloze', q: '"Be patient. Seeds are like ____ babies.', opts: ['sleeping', 'singing', 'swimming'], ans: 0 },
      { kind: 'cloze', q: 'On the sixth day, a tiny green ____ came out of the soil.', opts: ['sprout', 'spring', 'spoon'], ans: 0 }
    ]
  },
  {
    id: 'r54', title: 'The Moon at Night', emoji: '🌙', level: '五年级 · 科学',
    text: 'Leo looks at the moon every night. "The moon changes its shape!" he tells his sister. "Sometimes it is round like a plate. Sometimes it is thin like a boat." His sister says, "The moon does not really change. We just see different parts of its bright side." Leo draws the moon in his diary every week.',
    gloss: 'shape 形状 · thin 细的 · bright 明亮的',
    zh: '利奥每天晚上都观察月亮。"月亮会变样子！"他告诉妹妹，"有时它圆得像盘子，有时它细得像小船。"妹妹说："月亮其实没有变，我们只是看到了它明亮一面的不同部分。"利奥每个星期都在日记里画月亮。',
    notes: [
      { w: 'changes its shape', zh: '改变形状' },
      { w: 'round like a plate', zh: '圆得像盘子（like 像）' },
      { w: 'bright side', zh: '明亮的一面（被太阳照亮的一面）' },
      { w: 'in his diary', zh: '在他的日记里' }
    ],
    qs: [
      { kind: 'judge', q: 'The moon is always round like a plate.', ans: false },
      { kind: 'judge', q: 'Leo draws the moon in his diary every week.', ans: true },
      { kind: 'cloze', q: 'We just see different parts of its ____ side.', opts: ['bright', 'dark', 'back'], ans: 0 },
      { kind: 'cloze', q: '"The moon does not really ____.', opts: ['change', 'move', 'shine'], ans: 0 }
    ]
  },
  {
    id: 'r55', title: 'The Compass', emoji: '🧭', level: '六年级',
    text: 'Long ago, sailors found their way by the stars. But on cloudy nights, they could see nothing. Then the compass came to the rescue. A compass has a magnetic needle. The needle always points north, so people know which way to go. The compass is one of the four great inventions of ancient China. It changed the history of the world.',
    gloss: 'sailors 水手 · compass 指南针 · magnetic needle 磁针',
    zh: '很久以前，水手们靠星星辨认方向。可是在阴天的夜晚，他们什么也看不见。后来指南针来帮忙了。指南针有一根磁针，总是指向北方，人们因此知道该往哪儿走。指南针是中国古代四大发明之一，它改变了世界的历史。',
    notes: [
      { w: 'found their way', zh: '辨认方向；找到路（find one\'s way）' },
      { w: 'came to the rescue', zh: '前来救急；帮了大忙' },
      { w: 'points north', zh: '指向北方' },
      { w: 'one of the four great inventions', zh: '四大发明之一' }
    ],
    qs: [
      { kind: 'judge', q: 'Sailors could always see the stars at night.', ans: false },
      { kind: 'judge', q: 'The needle of a compass always points north.', ans: true },
      { kind: 'cloze', q: 'A compass has a ____ needle.', opts: ['magnetic', 'magic', 'music'], ans: 0 },
      { kind: 'cloze', q: 'The compass is one of the four great ____ of ancient China.', opts: ['inventions', 'islands', 'umbrellas'], ans: 0 }
    ]
  },
  {
    id: 'r56', title: 'A Visit to the Science Museum', emoji: '🔭', level: '六年级',
    text: 'Last weekend, Class 5 went to the Science Museum. They saw a real rocket and touched a rock from the moon. In the hall of light, they made rainbows with glass prisms. A guide showed them how electricity runs through a wire. "Science is everywhere," said Tom on the way home. "I want to be a scientist one day."',
    gloss: 'prisms 棱镜 · electricity 电 · guide 讲解员',
    zh: '上个周末，五班去了科技馆。他们看到了一枚真正的火箭，还摸了一块来自月球的石头。在光学展厅里，他们用玻璃棱镜造出了彩虹。一位讲解员给他们演示了电如何通过导线。汤姆在回家的路上说："科学无处不在，我有一天想成为科学家。"',
    notes: [
      { w: 'a rock from the moon', zh: '一块来自月球的石头' },
      { w: 'prism', zh: '棱镜（prisms 是复数）' },
      { w: 'electricity', zh: '电' },
      { w: 'on the way home', zh: '在回家的路上' }
    ],
    qs: [
      { kind: 'judge', q: 'Class 5 went to the Science Museum last weekend.', ans: true },
      { kind: 'judge', q: 'They made rainbows with paper.', ans: false },
      { kind: 'cloze', q: 'In the hall of light, they made rainbows with glass ____.', opts: ['prisms', 'pencils', 'plates'], ans: 0 },
      { kind: 'cloze', q: 'A guide showed them how ____ runs through a wire.', opts: ['electricity', 'water', 'wind'], ans: 0 }
    ]
  }
];

ENGLISH_READINGS.push(...ENGLISH_READINGS_PLUS);

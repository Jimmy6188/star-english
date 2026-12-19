/* ============================================================
 * 星际求知号 - 词库数据
 * 覆盖 1~6 年级核心词汇 136 词，按主题分为 8 个星系
 * 字段: word 单词 | zh 中文 | emoji 图鉴贴纸 | ex 例句 | exZh 例句中文
 *       cat 星系id | grade 年级(1-6) | level 同年级内难度 1易-3难
 * 自定义词不设 grade，表示任何范围下都可学
 * ============================================================ */

const WORD_PACKS = [
  {
    id: 'school', name: '学校星系', emoji: '🏫', color: '#4fd1ff',
    desc: '教室里的学习用品',
    words: [
      { word: 'book',      zh: '书，书本', emoji: '📖', grade: 1, level: 1, ex: 'I read a book every day.',    exZh: '我每天读一本书。' },
      { word: 'pen',       zh: '钢笔，笔', emoji: '🖊️', grade: 1, level: 1, ex: 'This pen is new.',            exZh: '这支笔是新的。' },
      { word: 'pencil',    zh: '铅笔',     emoji: '✏️', grade: 1, level: 1, ex: 'Where is my pencil?',         exZh: '我的铅笔在哪里？' },
      { word: 'crayon',    zh: '蜡笔',     emoji: '🖍️', grade: 1, level: 2, ex: 'I draw with a crayon.',       exZh: '我用蜡笔画画。' },
      { word: 'door',      zh: '门',       emoji: '🚪', grade: 1, level: 1, ex: 'Close the door, please.',     exZh: '请关门。' },
      { word: 'ruler',     zh: '尺子',     emoji: '📏', grade: 2, level: 2, ex: 'Draw a line with the ruler.', exZh: '用尺子画一条线。' },
      { word: 'chair',     zh: '椅子',     emoji: '🪑', grade: 2, level: 2, ex: 'Sit on the chair, please.',   exZh: '请坐在椅子上。' },
      { word: 'window',    zh: '窗户',     emoji: '🪟', grade: 2, level: 2, ex: 'Look out of the window.',     exZh: '看窗外。' },
      { word: 'clock',     zh: '时钟',     emoji: '🕐', grade: 3, level: 2, ex: 'The clock is on the wall.',   exZh: '时钟在墙上。' },
      { word: 'light',     zh: '灯，电灯', emoji: '💡', grade: 3, level: 2, ex: 'Turn on the light.',          exZh: '打开灯。' },
      { word: 'schoolbag', zh: '书包',     emoji: '🎒', grade: 3, level: 3, ex: 'My schoolbag is heavy.',      exZh: '我的书包很重。' },
      { word: 'classroom', zh: '教室',     emoji: '🏫', grade: 3, level: 3, ex: 'Our classroom is big.',       exZh: '我们的教室很大。' },
      { word: 'music',     zh: '音乐',     emoji: '🎵', grade: 4, level: 2, ex: 'I like music very much.',     exZh: '我非常喜欢音乐。' },
      { word: 'art',       zh: '美术，艺术', emoji: '🎨', grade: 4, level: 2, ex: 'We draw pictures in art class.', exZh: '我们在美术课上画画。' },
      { word: 'math',      zh: '数学',     emoji: '➗', grade: 4, level: 2, ex: 'Math is fun for me.',         exZh: '数学对我来说很有趣。' },
      { word: 'english',   zh: '英语',     emoji: '🔤', grade: 4, level: 3, ex: 'We speak English in class.',  exZh: '我们在课堂上讲英语。' },
      { word: 'science',   zh: '科学',     emoji: '🔬', grade: 5, level: 3, ex: 'Science is interesting.',     exZh: '科学很有意思。' },
      { word: 'dictionary', zh: '词典',    emoji: '📕', grade: 6, level: 3, ex: 'Look it up in the dictionary.', exZh: '去词典里查一查。' }
    ]
  },
  {
    id: 'animal', name: '动物星系', emoji: '🐾', color: '#58e08a',
    desc: '可爱的动物朋友们',
    words: [
      { word: 'cat',      zh: '猫',   emoji: '🐱', grade: 1, level: 1, ex: 'The cat is sleeping.',          exZh: '猫在睡觉。' },
      { word: 'dog',      zh: '狗',   emoji: '🐶', grade: 1, level: 1, ex: 'I have a little dog.',          exZh: '我有一只小狗。' },
      { word: 'bird',     zh: '鸟',   emoji: '🐦', grade: 1, level: 1, ex: 'The bird can fly.',             exZh: '鸟会飞。' },
      { word: 'fish',     zh: '鱼',   emoji: '🐟', grade: 1, level: 1, ex: 'Fish live in water.',           exZh: '鱼生活在水里。' },
      { word: 'duck',     zh: '鸭子', emoji: '🦆', grade: 1, level: 1, ex: 'The duck is swimming.',         exZh: '鸭子在游泳。' },
      { word: 'pig',      zh: '猪',   emoji: '🐷', grade: 1, level: 1, ex: 'The pig is fat.',               exZh: '猪很胖。' },
      { word: 'bee',      zh: '蜜蜂', emoji: '🐝', grade: 2, level: 2, ex: 'The bee can make honey.',       exZh: '蜜蜂会酿蜜。' },
      { word: 'frog',     zh: '青蛙', emoji: '🐸', grade: 2, level: 2, ex: 'The frog can jump.',            exZh: '青蛙会跳。' },
      { word: 'mouse',    zh: '老鼠', emoji: '🐭', grade: 2, level: 2, ex: 'The mouse is small.',           exZh: '老鼠很小。' },
      { word: 'cow',      zh: '奶牛', emoji: '🐮', grade: 2, level: 2, ex: 'The cow gives us milk.',        exZh: '奶牛给我们牛奶。' },
      { word: 'horse',    zh: '马',   emoji: '🐴', grade: 2, level: 2, ex: 'The horse runs fast.',          exZh: '马跑得很快。' },
      { word: 'rabbit',   zh: '兔子', emoji: '🐰', grade: 2, level: 2, ex: 'The rabbit likes carrots.',     exZh: '兔子喜欢胡萝卜。' },
      { word: 'panda',    zh: '熊猫', emoji: '🐼', grade: 2, level: 2, ex: 'The panda is black and white.', exZh: '熊猫是黑白色的。' },
      { word: 'monkey',   zh: '猴子', emoji: '🐵', grade: 2, level: 2, ex: 'The monkey can climb trees.',   exZh: '猴子会爬树。' },
      { word: 'tiger',    zh: '老虎', emoji: '🐯', grade: 3, level: 2, ex: 'The tiger is strong.',          exZh: '老虎很强壮。' },
      { word: 'lion',     zh: '狮子', emoji: '🦁', grade: 3, level: 2, ex: 'The lion is the king.',         exZh: '狮子是百兽之王。' },
      { word: 'sheep',    zh: '绵羊', emoji: '🐑', grade: 3, level: 2, ex: 'The sheep has soft wool.',      exZh: '绵羊有软软的毛。' },
      { word: 'elephant', zh: '大象', emoji: '🐘', grade: 3, level: 3, ex: 'The elephant has a long nose.', exZh: '大象有长鼻子。' },
      { word: 'snake',    zh: '蛇',   emoji: '🐍', grade: 4, level: 2, ex: 'The snake has no legs.',        exZh: '蛇没有腿。' },
      { word: 'turtle',   zh: '海龟', emoji: '🐢', grade: 4, level: 2, ex: 'The turtle walks slowly.',      exZh: '海龟走得很慢。' },
      { word: 'penguin',  zh: '企鹅', emoji: '🐧', grade: 4, level: 2, ex: 'The penguin lives in cold places.', exZh: '企鹅住在寒冷的地方。' },
      { word: 'butterfly', zh: '蝴蝶', emoji: '🦋', grade: 4, level: 3, ex: 'The butterfly is beautiful.', exZh: '蝴蝶很漂亮。' },
      { word: 'shark',    zh: '鲨鱼', emoji: '🦈', grade: 5, level: 3, ex: 'The shark swims very fast.',    exZh: '鲨鱼游得非常快。' },
      { word: 'whale',    zh: '鲸鱼', emoji: '🐳', grade: 5, level: 3, ex: 'The whale is very big.',        exZh: '鲸鱼非常大。' },
      { word: 'dolphin',  zh: '海豚', emoji: '🐬', grade: 5, level: 3, ex: 'The dolphin is smart.',         exZh: '海豚很聪明。' },
      { word: 'wolf',     zh: '狼',   emoji: '🐺', grade: 5, level: 3, ex: 'Wolves live together.',         exZh: '狼群居生活。' },
      { word: 'owl',      zh: '猫头鹰', emoji: '🦉', grade: 5, level: 3, ex: 'The owl sleeps in the day.', exZh: '猫头鹰白天睡觉。' }
    ]
  },
  {
    id: 'food', name: '食物星系', emoji: '🍎', color: '#ffb35c',
    desc: '好吃的食物和水果',
    words: [
      { word: 'apple',   zh: '苹果', emoji: '🍎', grade: 1, level: 1, ex: 'The apple is sweet.',         exZh: '苹果很甜。' },
      { word: 'egg',     zh: '鸡蛋', emoji: '🥚', grade: 1, level: 1, ex: 'I eat an egg for breakfast.', exZh: '我早餐吃一个鸡蛋。' },
      { word: 'rice',    zh: '米饭', emoji: '🍚', grade: 1, level: 1, ex: 'We eat rice for lunch.',      exZh: '我们午餐吃米饭。' },
      { word: 'water',   zh: '水',   emoji: '💧', grade: 1, level: 1, ex: 'I drink water every day.',    exZh: '我每天喝水。' },
      { word: 'banana',  zh: '香蕉', emoji: '🍌', grade: 2, level: 2, ex: 'Monkeys like bananas.',       exZh: '猴子喜欢香蕉。' },
      { word: 'orange',  zh: '橙子，橘子', emoji: '🍊', grade: 2, level: 2, ex: 'This orange is sour.', exZh: '这个橙子很酸。' },
      { word: 'pear',    zh: '梨',   emoji: '🍐', grade: 2, level: 2, ex: 'I want a big pear.',          exZh: '我想要一个大梨。' },
      { word: 'milk',    zh: '牛奶', emoji: '🥛', grade: 2, level: 2, ex: 'Drink milk every day.',       exZh: '每天喝牛奶。' },
      { word: 'candy',   zh: '糖果', emoji: '🍬', grade: 2, level: 2, ex: 'The candy is sweet.',         exZh: '糖果很甜。' },
      { word: 'cake',    zh: '蛋糕', emoji: '🍰', grade: 3, level: 2, ex: 'The cake is yummy.',          exZh: '蛋糕很好吃。' },
      { word: 'bread',   zh: '面包', emoji: '🍞', grade: 3, level: 2, ex: 'I like bread and milk.',      exZh: '我喜欢面包和牛奶。' },
      { word: 'grape',   zh: '葡萄', emoji: '🍇', grade: 3, level: 2, ex: 'Grapes are purple.',          exZh: '葡萄是紫色的。' },
      { word: 'noodles', zh: '面条', emoji: '🍜', grade: 3, level: 3, ex: 'The noodles are hot.',        exZh: '面条很热。' },
      { word: 'juice',   zh: '果汁', emoji: '🧃', grade: 3, level: 2, ex: 'This juice is sweet.',        exZh: '这杯果汁很甜。' },
      { word: 'cookie',  zh: '曲奇，饼干', emoji: '🍪', grade: 3, level: 2, ex: 'Grandma makes cookies.', exZh: '奶奶做饼干。' },
      { word: 'tea',     zh: '茶',   emoji: '🍵', grade: 4, level: 2, ex: 'Grandpa drinks tea.',         exZh: '爷爷喝茶。' },
      { word: 'chicken', zh: '鸡肉', emoji: '🍗', grade: 4, level: 3, ex: 'I like chicken best.',        exZh: '我最喜欢鸡肉。' },
      { word: 'strawberry', zh: '草莓', emoji: '🍓', grade: 4, level: 3, ex: 'The strawberry is red.',  exZh: '草莓是红色的。' },
      { word: 'watermelon', zh: '西瓜', emoji: '🍉', grade: 4, level: 3, ex: 'The watermelon is big.',  exZh: '西瓜很大。' },
      { word: 'peach',   zh: '桃子', emoji: '🍑', grade: 4, level: 2, ex: 'The peach is soft.',          exZh: '桃子软软的。' },
      { word: 'hamburger', zh: '汉堡包', emoji: '🍔', grade: 4, level: 3, ex: 'The hamburger is yummy.', exZh: '汉堡包很好吃。' },
      { word: 'fries',   zh: '薯条', emoji: '🍟', grade: 4, level: 3, ex: 'The fries are hot.',          exZh: '薯条热腾腾的。' },
      { word: 'sandwich', zh: '三明治', emoji: '🥪', grade: 5, level: 3, ex: 'I make a sandwich for dad.', exZh: '我给爸爸做三明治。' }
    ]
  },
  {
    id: 'home', name: '家庭星系', emoji: '🏠', color: '#ff8fab',
    desc: '家人和家里的事物',
    words: [
      { word: 'home',    zh: '家', emoji: '🏠', grade: 1, level: 1, ex: 'Welcome to my home.',       exZh: '欢迎来我家。' },
      { word: 'father',  zh: '爸爸，父亲', emoji: '👨', grade: 2, level: 2, ex: 'My father is a doctor.', exZh: '我的爸爸是医生。' },
      { word: 'mother',  zh: '妈妈，母亲', emoji: '👩', grade: 2, level: 2, ex: 'My mother cooks well.',  exZh: '我妈妈做饭很好吃。' },
      { word: 'friend',  zh: '朋友', emoji: '🤝', grade: 2, level: 2, ex: 'We are good friends.',    exZh: '我们是好朋友。' },
      { word: 'bed',     zh: '床',   emoji: '🛏️', grade: 2, level: 1, ex: 'I go to bed at nine.',    exZh: '我九点上床睡觉。' },
      { word: 'tv',      zh: '电视', emoji: '📺', grade: 2, level: 2, ex: 'We watch TV at night.',   exZh: '我们晚上看电视。' },
      { word: 'brother', zh: '哥哥，弟弟', emoji: '👦', grade: 3, level: 2, ex: 'My brother is tall.',  exZh: '我的哥哥很高。' },
      { word: 'sister',  zh: '姐姐，妹妹', emoji: '👧', grade: 3, level: 2, ex: 'My sister is cute.',   exZh: '我的妹妹很可爱。' },
      { word: 'grandpa', zh: '爷爷，外公', emoji: '👴', grade: 3, level: 2, ex: 'Grandpa tells me stories.', exZh: '爷爷给我讲故事。' },
      { word: 'grandma', zh: '奶奶，外婆', emoji: '👵', grade: 3, level: 2, ex: 'Grandma makes nice cakes.', exZh: '奶奶做的蛋糕很好吃。' },
      { word: 'family',  zh: '家庭，家人', emoji: '👪', grade: 3, level: 2, ex: 'I love my family.',    exZh: '我爱我的家人。' },
      { word: 'key',     zh: '钥匙', emoji: '🔑', grade: 3, level: 2, ex: 'Where is the key?',        exZh: '钥匙在哪里？' },
      { word: 'phone',   zh: '电话，手机', emoji: '📱', grade: 3, level: 2, ex: 'The phone is ringing.', exZh: '电话响了。' },
      { word: 'sofa',    zh: '沙发', emoji: '🛋️', grade: 3, level: 2, ex: 'The cat is on the sofa.',  exZh: '猫在沙发上。' },
      { word: 'wall',    zh: '墙',   emoji: '🧱', grade: 4, level: 2, ex: 'The picture is on the wall.', exZh: '画在墙上。' }
    ]
  },
  {
    id: 'body', name: '身体星系', emoji: '🧒', color: '#c792ff',
    desc: '我们的身体部位',
    words: [
      { word: 'face',   zh: '脸，面孔', emoji: '😊', grade: 1, level: 1, ex: 'Wash your face, please.',     exZh: '请洗脸。' },
      { word: 'hand',   zh: '手',       emoji: '✋', grade: 1, level: 1, ex: 'Raise your hand, please.',    exZh: '请举手。' },
      { word: 'eye',    zh: '眼睛',     emoji: '👁️', grade: 2, level: 1, ex: 'I see with my eyes.',        exZh: '我用眼睛看。' },
      { word: 'ear',    zh: '耳朵',     emoji: '👂', grade: 2, level: 1, ex: 'I hear with my ears.',       exZh: '我用耳朵听。' },
      { word: 'nose',   zh: '鼻子',     emoji: '👃', grade: 2, level: 1, ex: 'The dog has a wet nose.',    exZh: '狗的鼻子湿湿的。' },
      { word: 'finger', zh: '手指',     emoji: '☝️', grade: 2, level: 2, ex: 'I have ten fingers.',        exZh: '我有十根手指。' },
      { word: 'mouth',  zh: '嘴，嘴巴', emoji: '👄', grade: 3, level: 2, ex: 'Open your mouth, please.',   exZh: '请张开嘴。' },
      { word: 'arm',    zh: '手臂',     emoji: '💪', grade: 3, level: 2, ex: 'My arms are strong.',        exZh: '我的手臂很强壮。' },
      { word: 'leg',    zh: '腿',       emoji: '🦵', grade: 3, level: 2, ex: 'I run with my legs.',        exZh: '我用腿跑步。' },
      { word: 'foot',   zh: '脚，足',   emoji: '🦶', grade: 3, level: 2, ex: 'My left foot hurts.',        exZh: '我的左脚疼。' },
      { word: 'tooth',  zh: '牙齿',     emoji: '🦷', grade: 4, level: 2, ex: 'Brush your teeth every day.', exZh: '每天刷牙。' },
      { word: 'hair',   zh: '头发',     emoji: '💇', grade: 4, level: 2, ex: 'She has long hair.',         exZh: '她有长头发。' },
      { word: 'heart',  zh: '心脏，心', emoji: '❤️', grade: 5, level: 3, ex: 'My heart is beating fast.',  exZh: '我的心跳得很快。' },
      { word: 'brain',  zh: '大脑',     emoji: '🧠', grade: 6, level: 3, ex: 'The brain is amazing.',      exZh: '大脑太神奇了。' }
    ]
  },
  {
    id: 'nature', name: '自然星系', emoji: '🌿', color: '#6ee7d5',
    desc: '天气和大自然',
    words: [
      { word: 'sun',      zh: '太阳', emoji: '☀️', grade: 1, level: 1, ex: 'The sun is bright today.',   exZh: '今天阳光很灿烂。' },
      { word: 'moon',     zh: '月亮', emoji: '🌙', grade: 1, level: 1, ex: 'The moon is round tonight.', exZh: '今晚的月亮很圆。' },
      { word: 'star',     zh: '星星', emoji: '⭐', grade: 1, level: 1, ex: 'I can see many stars.',      exZh: '我能看到很多星星。' },
      { word: 'cloud',    zh: '云，云朵', emoji: '☁️', grade: 2, level: 2, ex: 'The cloud is white.',   exZh: '云朵是白色的。' },
      { word: 'rain',     zh: '雨，下雨', emoji: '🌧️', grade: 2, level: 1, ex: 'The rain is heavy.',    exZh: '雨下得很大。' },
      { word: 'snow',     zh: '雪，下雪', emoji: '❄️', grade: 2, level: 1, ex: 'The snow is cold.',     exZh: '雪很冷。' },
      { word: 'tree',     zh: '树',   emoji: '🌳', grade: 2, level: 1, ex: 'The tree is tall.',          exZh: '这棵树很高。' },
      { word: 'grass',    zh: '草，草地', emoji: '🌱', grade: 2, level: 2, ex: 'The grass is green.',   exZh: '草是绿色的。' },
      { word: 'wind',     zh: '风',   emoji: '🌬️', grade: 3, level: 2, ex: 'The wind is strong today.',  exZh: '今天风很大。' },
      { word: 'flower',   zh: '花',   emoji: '🌸', grade: 3, level: 2, ex: 'The flower is beautiful.',   exZh: '这朵花很美。' },
      { word: 'sea',      zh: '大海', emoji: '🌊', grade: 3, level: 2, ex: 'The sea is blue.',           exZh: '大海是蓝色的。' },
      { word: 'sky',      zh: '天空', emoji: '🌤️', grade: 3, level: 2, ex: 'The sky is clear today.',    exZh: '今天天空很晴朗。' },
      { word: 'leaf',     zh: '叶子', emoji: '🍃', grade: 4, level: 2, ex: 'The leaf is green.',         exZh: '叶子是绿色的。' },
      { word: 'weather',  zh: '天气', emoji: '🌦️', grade: 4, level: 2, ex: 'The weather is nice today.', exZh: '今天天气很好。' },
      { word: 'mountain', zh: '山，高山', emoji: '⛰️', grade: 5, level: 3, ex: 'The mountain is very high.', exZh: '这座山非常高。' },
      { word: 'spring',   zh: '春天', emoji: '🌷', grade: 5, level: 2, ex: 'Flowers come out in spring.', exZh: '春天花儿开了。' },
      { word: 'summer',   zh: '夏天', emoji: '🏖️', grade: 5, level: 2, ex: 'I swim in summer.',          exZh: '我夏天游泳。' },
      { word: 'autumn',   zh: '秋天', emoji: '🍂', grade: 5, level: 2, ex: 'Leaves fall in autumn.',     exZh: '秋天叶子落了。' },
      { word: 'winter',   zh: '冬天', emoji: '⛄', grade: 5, level: 2, ex: 'It is cold in winter.',      exZh: '冬天很冷。' },
      { word: 'forest',   zh: '森林', emoji: '🌲', grade: 5, level: 3, ex: 'Birds live in the forest.',  exZh: '鸟儿住在森林里。' },
      { word: 'river',    zh: '河流', emoji: '🏞️', grade: 5, level: 3, ex: 'The river runs to the sea.', exZh: '河流奔向大海。' },
      { word: 'beach',    zh: '海滩', emoji: '🏝️', grade: 5, level: 3, ex: 'We play on the beach.',      exZh: '我们在海滩上玩。' },
      { word: 'island',   zh: '岛屿', emoji: '🌴', grade: 6, level: 3, ex: 'The island is far away.',    exZh: '那个岛很远。' }
    ]
  },
  {
    id: 'color', name: '色彩星系', emoji: '🌈', color: '#ff6bd6',
    desc: '五颜六色的世界',
    words: [
      { word: 'red',    zh: '红色', emoji: '🟥', grade: 1, level: 1, ex: 'The apple is red.',     exZh: '苹果是红色的。' },
      { word: 'blue',   zh: '蓝色', emoji: '🟦', grade: 1, level: 1, ex: 'The sky is blue.',      exZh: '天空是蓝色的。' },
      { word: 'black',  zh: '黑色', emoji: '⬛', grade: 1, level: 1, ex: 'The cat is black.',     exZh: '这只猫是黑色的。' },
      { word: 'white',  zh: '白色', emoji: '⬜', grade: 1, level: 1, ex: 'The snow is white.',    exZh: '雪是白色的。' },
      { word: 'yellow', zh: '黄色', emoji: '🟨', grade: 2, level: 2, ex: 'The banana is yellow.', exZh: '香蕉是黄色的。' },
      { word: 'green',  zh: '绿色', emoji: '🟩', grade: 2, level: 2, ex: 'The tree is green.',    exZh: '树是绿色的。' },
      { word: 'pink',   zh: '粉色', emoji: '💗', grade: 2, level: 2, ex: 'The pig is pink.',      exZh: '猪是粉色的。' },
      { word: 'purple', zh: '紫色', emoji: '🟪', grade: 3, level: 2, ex: 'The grape is purple.',  exZh: '葡萄是紫色的。' },
      { word: 'brown',  zh: '棕色', emoji: '🟤', grade: 3, level: 2, ex: 'The bear is brown.',    exZh: '熊是棕色的。' },
      { word: 'rainbow', zh: '彩虹', emoji: '🌈', grade: 4, level: 3, ex: 'Look at the rainbow!', exZh: '看那条彩虹！' },
      { word: 'gold',   zh: '金色', emoji: '🥇', grade: 5, level: 3, ex: 'The star is gold.',     exZh: '星星是金色的。' },
      { word: 'silver', zh: '银色', emoji: '🥈', grade: 6, level: 3, ex: 'The moon is silver.',   exZh: '月亮是银色的。' }
    ]
  },
  {
    id: 'number', name: '数字星系', emoji: '🔢', color: '#a0e7a0',
    desc: '一二三，数一数',
    words: [
      { word: 'one',   zh: '一', emoji: '1️⃣', grade: 1, level: 1, ex: 'I have one brother.',   exZh: '我有一个哥哥。' },
      { word: 'two',   zh: '二', emoji: '2️⃣', grade: 1, level: 1, ex: 'Two birds are singing.', exZh: '两只鸟在唱歌。' },
      { word: 'three', zh: '三', emoji: '3️⃣', grade: 1, level: 1, ex: 'Three cats are here.',  exZh: '三只猫在这里。' },
      { word: 'four',  zh: '四', emoji: '4️⃣', grade: 1, level: 1, ex: 'A table has four legs.', exZh: '桌子有四条腿。' },
      { word: 'five',  zh: '五', emoji: '5️⃣', grade: 1, level: 1, ex: 'Give me five!',         exZh: '来击个掌！' },
      { word: 'ten',   zh: '十', emoji: '🔟', grade: 1, level: 2, ex: 'I have ten fingers.',   exZh: '我有十根手指。' },
      { word: 'six',   zh: '六', emoji: '6️⃣', grade: 2, level: 2, ex: 'Six ducks swim away.',  exZh: '六只鸭子游走了。' },
      { word: 'seven', zh: '七', emoji: '7️⃣', grade: 2, level: 2, ex: 'Seven days make a week.', exZh: '一周有七天。' },
      { word: 'eight', zh: '八', emoji: '8️⃣', grade: 2, level: 2, ex: 'Eight legs on a spider.', exZh: '蜘蛛有八条腿。' },
      { word: 'nine',  zh: '九', emoji: '9️⃣', grade: 2, level: 2, ex: 'Nine stars in the sky.', exZh: '天上有九颗星星。' }
    ]
  },
  {
    id: 'challenge', name: '挑战星系 · 五六年级', emoji: '🌠', color: '#b28dff',
    desc: '学有余力？来摘这些高年级的星',
    words: [
      /* ---- 五年级 ---- */
      { word: 'swim',       zh: '游泳',       emoji: '🏊', grade: 5, level: 2, ex: 'I can swim in summer.',          exZh: '夏天我能游泳。' },
      { word: 'dance',      zh: '跳舞',       emoji: '💃', grade: 5, level: 2, ex: 'She likes to dance.',            exZh: '她喜欢跳舞。' },
      { word: 'draw',       zh: '画画',       emoji: '🖌️', grade: 5, level: 2, ex: 'I can draw a cat.',              exZh: '我会画猫。' },
      { word: 'cook',       zh: '烹饪，煮',   emoji: '👩‍🍳', grade: 5, level: 2, ex: 'Mum cooks nice food.',          exZh: '妈妈做的饭很好吃。' },
      { word: 'visit',      zh: '参观；看望', emoji: '🏛️', grade: 5, level: 2, ex: 'We visit the museum today.',     exZh: '我们今天参观博物馆。' },
      { word: 'carry',      zh: '携带；搬运', emoji: '🎒', grade: 5, level: 2, ex: 'Can you carry the box?',         exZh: '你能搬这个箱子吗？' },
      { word: 'catch',      zh: '接住；抓住', emoji: '🧤', grade: 5, level: 2, ex: 'Catch the ball!',                exZh: '接住球！' },
      { word: 'throw',      zh: '扔；投掷',   emoji: '🥏', grade: 5, level: 2, ex: 'Don\'t throw rubbish here.',     exZh: '别在这里扔垃圾。' },
      { word: 'delicious',  zh: '美味的',     emoji: '😋', grade: 5, level: 2, ex: 'The dumplings are delicious.',   exZh: '饺子很好吃。' },
      { word: 'famous',     zh: '著名的',     emoji: '🌠', grade: 5, level: 2, ex: 'He is a famous writer.',         exZh: '他是一位著名作家。' },
      { word: 'interesting', zh: '有趣的',    emoji: '🤩', grade: 5, level: 2, ex: 'The book is interesting.',       exZh: '这本书很有趣。' },
      { word: 'difficult',  zh: '困难的',     emoji: '🧗', grade: 5, level: 2, ex: 'This question is difficult.',    exZh: '这道题很难。' },
      { word: 'dangerous',  zh: '危险的',     emoji: '⚠️', grade: 5, level: 2, ex: 'Fire is dangerous.',             exZh: '火很危险。' },
      { word: 'hungry',     zh: '饥饿的',     emoji: '🍽️', grade: 5, level: 1, ex: 'I am hungry now.',               exZh: '我现在饿了。' },
      { word: 'thirsty',    zh: '口渴的',     emoji: '🥤', grade: 5, level: 1, ex: 'I feel thirsty.',                exZh: '我觉得口渴。' },
      { word: 'healthy',    zh: '健康的',     emoji: '🥗', grade: 5, level: 2, ex: 'Vegetables are healthy.',        exZh: '蔬菜很健康。' },
      { word: 'exercise',   zh: '锻炼；练习', emoji: '🏃', grade: 5, level: 2, ex: 'I exercise every day.',          exZh: '我每天锻炼。' },
      { word: 'kitchen',    zh: '厨房',       emoji: '🍳', grade: 5, level: 2, ex: 'Mum is in the kitchen.',         exZh: '妈妈在厨房里。' },
      { word: 'fridge',     zh: '冰箱',       emoji: '🧊', grade: 5, level: 2, ex: 'The milk is in the fridge.',     exZh: '牛奶在冰箱里。' },
      { word: 'garden',     zh: '花园',       emoji: '🏡', grade: 5, level: 2, ex: 'Flowers grow in the garden.',    exZh: '花园里种着花。' },
      { word: 'weekend',    zh: '周末',       emoji: '🎉', grade: 5, level: 1, ex: 'I swim at the weekend.',         exZh: '周末我去游泳。' },
      { word: 'hobby',      zh: '爱好',       emoji: '🎨', grade: 5, level: 2, ex: 'My hobby is drawing.',           exZh: '我的爱好是画画。' },
      { word: 'photo',      zh: '照片',       emoji: '📷', grade: 5, level: 2, ex: 'Let\'s take a photo.',           exZh: '我们拍张照吧。' },
      { word: 'holiday',    zh: '假日，假期', emoji: '🏖️', grade: 5, level: 2, ex: 'The holiday is coming.',         exZh: '假期快到了。' },
      { word: 'secret',     zh: '秘密',       emoji: '🤫', grade: 5, level: 3, ex: 'It\'s a secret!',                exZh: '这是个秘密！' },
      { word: 'language',   zh: '语言',       emoji: '🗣️', grade: 5, level: 3, ex: 'English is a world language.',   exZh: '英语是世界语言。' },
      { word: 'country',    zh: '国家',       emoji: '🗺️', grade: 5, level: 2, ex: 'China is a big country.',        exZh: '中国是个大国。' },
      { word: 'festival',   zh: '节日',       emoji: '🏮', grade: 5, level: 2, ex: 'The Spring Festival is fun.',    exZh: '春节很有趣。' },
      { word: 'candle',     zh: '蜡烛',       emoji: '🕯️', grade: 5, level: 2, ex: 'Blow out the candles!',          exZh: '吹灭蜡烛！' },
      { word: 'balloon',    zh: '气球',       emoji: '🎈', grade: 5, level: 2, ex: 'I like balloons.',               exZh: '我喜欢气球。' },
      { word: 'party',      zh: '派对，聚会', emoji: '🥳', grade: 5, level: 1, ex: 'Welcome to my party!',           exZh: '欢迎来我的派对！' },
      { word: 'market',     zh: '市场',       emoji: '🏪', grade: 5, level: 2, ex: 'Grandma buys food at the market.', exZh: '奶奶在市场买食物。' },
      { word: 'vegetable',  zh: '蔬菜',       emoji: '🥬', grade: 5, level: 2, ex: 'Eat more vegetables.',           exZh: '多吃蔬菜。' },
      { word: 'tomato',     zh: '番茄，西红柿', emoji: '🍅', grade: 5, level: 2, ex: 'The tomato is red.',          exZh: '番茄是红色的。' },
      { word: 'potato',     zh: '土豆',       emoji: '🥔', grade: 5, level: 2, ex: 'This is a big potato.',          exZh: '这是个土豆。' },
      { word: 'dumpling',   zh: '饺子',       emoji: '🥟', grade: 5, level: 2, ex: 'Chinese dumplings are delicious.', exZh: '中国饺子很好吃。' },
      { word: 'snack',      zh: '零食',       emoji: '🍿', grade: 5, level: 2, ex: 'Don\'t eat too many snacks.',    exZh: '别吃太多零食。' },
      /* ---- 六年级 ---- */
      { word: 'universe',   zh: '宇宙',       emoji: '🌌', grade: 6, level: 3, ex: 'The universe is very big.',      exZh: '宇宙非常大。' },
      { word: 'planet',     zh: '行星',       emoji: '🪐', grade: 6, level: 2, ex: 'The Earth is a planet.',         exZh: '地球是一颗行星。' },
      { word: 'gravity',    zh: '重力，引力', emoji: '🍎', grade: 6, level: 3, ex: 'There is no gravity in space.',  exZh: '太空中没有重力。' },
      { word: 'experiment', zh: '实验',       emoji: '🧪', grade: 6, level: 3, ex: 'We do an experiment in class.',  exZh: '我们在课上做实验。' },
      { word: 'invent',     zh: '发明',       emoji: '💡', grade: 6, level: 3, ex: 'He wants to invent a robot.',    exZh: '他想发明一个机器人。' },
      { word: 'discover',   zh: '发现',       emoji: '🔍', grade: 6, level: 3, ex: 'Scientists discover new stars.', exZh: '科学家发现新恒星。' },
      { word: 'energy',     zh: '能量，能源', emoji: '⚡', grade: 6, level: 3, ex: 'The sun gives us energy.',       exZh: '太阳给我们能量。' },
      { word: 'environment', zh: '环境',      emoji: '🌏', grade: 6, level: 3, ex: 'The environment is important.', exZh: '环境很重要。' },
      { word: 'protect',    zh: '保护',       emoji: '🛡️', grade: 6, level: 2, ex: 'Protect your eyes.',             exZh: '保护你的眼睛。' },
      { word: 'recycle',    zh: '回收，再利用', emoji: '♻️', grade: 6, level: 3, ex: 'Please recycle the bottles.', exZh: '请回收这些瓶子。' },
      { word: 'temperature', zh: '温度',      emoji: '🌡️', grade: 6, level: 3, ex: 'The temperature is high today.', exZh: '今天温度很高。' },
      { word: 'direction',  zh: '方向',       emoji: '🧭', grade: 6, level: 3, ex: 'A compass shows direction.',     exZh: '指南针指示方向。' },
      { word: 'suitcase',   zh: '行李箱',     emoji: '🧳', grade: 6, level: 2, ex: 'My suitcase is heavy.',          exZh: '我的行李箱很重。' },
      { word: 'camera',     zh: '相机',       emoji: '📸', grade: 6, level: 2, ex: 'Dad has a new camera.',          exZh: '爸爸有一台新相机。' },
      { word: 'umbrella',   zh: '雨伞',       emoji: '☂️', grade: 6, level: 2, ex: 'Take an umbrella today.',        exZh: '今天带把伞。' },
      { word: 'wallet',     zh: '钱包',       emoji: '👛', grade: 6, level: 2, ex: 'There is money in the wallet.',  exZh: '钱包里有钱。' },
      { word: 'chopsticks', zh: '筷子',       emoji: '🥢', grade: 6, level: 2, ex: 'We eat with chopsticks.',        exZh: '我们用筷子吃饭。' },
      { word: 'theatre',    zh: '剧院',       emoji: '🎭', grade: 6, level: 3, ex: 'We watch a play at the theatre.', exZh: '我们在剧院看戏。' },
      { word: 'concert',    zh: '音乐会',     emoji: '🎻', grade: 6, level: 3, ex: 'The concert is wonderful.',      exZh: '音乐会太棒了。' }
    ]
  }
];

/* 宠物进化阶段：累计喂养次数达到阈值即进化（金币经济：喂一次 20 金币，满级约需 2-3 周）
 * 阈值各物种通用（0/15/60），形态名按物种取 PET_KINDS[].stages */
const PET_STAGES = [
  { name: '探测球',   need: 0,  desc: '刚降落的小小探测器' },
  { name: '小机器人', need: 15, desc: '长出了机械臂的伙伴' },
  { name: '机甲伙伴', need: 60, desc: '展开太阳能翅膀，超酷！' }
];

/* ---------- 伙伴物种（v36：多款伙伴任孩子挑选） ----------
 * 首款机器人免费（老存档默认），其余金币招募、招募后随时免费切换；
 * 各物种 SVG 共用同一画布坐标（头中心 100,62 / 身体 55~145 × 98~166），
 * 因此全部装扮（头饰/脸部/围绕）可直接上身，星盒掉落池通用。 */
const PET_KINDS = [
  {
    id: 'bot', name: '星球机器人', emoji: '🤖', price: 0,
    desc: '经典小星，可靠的老朋友',
    stages: [
      { name: '探测球',   desc: '刚降落的小小探测器' },
      { name: '小机器人', desc: '长出了机械臂的伙伴' },
      { name: '机甲伙伴', desc: '展开太阳能翅膀，超酷！' }
    ]
  },
  {
    id: 'cat', name: '星际猫', emoji: '🐱', price: 200,
    desc: '踩着喷气尾焰的太空猫',
    stages: [
      { name: '光点小猫', desc: '一颗好奇的猫形光点' },
      { name: '喷气小猫', desc: '装上喷气背包的小猫' },
      { name: '星舰猫长', desc: '尾巴一甩就能跳跃星系' }
    ]
  },
  {
    id: 'dino', name: '机械小恐龙', emoji: '🦖', price: 260,
    desc: '背鳍会发光的小恐龙',
    stages: [
      { name: '蛋壳小龙', desc: '刚顶破蛋壳探出头' },
      { name: '机械幼龙', desc: '装上机械背鳍的恐龙' },
      { name: '深空龙王', desc: '尾焰喷涌的深空龙王' }
    ]
  },
  {
    id: 'alien', name: '深空小紫人', emoji: '👾', price: 300,
    desc: '坐着小飞碟来的星云客',
    stages: [
      { name: '迷路小紫人', desc: '坐着小飞碟迷路啦' },
      { name: '充能小紫人', desc: '触角吸满了星能量' },
      { name: '星云使者',   desc: '全身闪着星云的光' }
    ]
  }
];

/* 喂食价格（金币） */
const FEED_COST = 20;

/* ---------- 机器伙伴装扮（长期金币出口） ----------
 * cat: head 头饰 / face 脸部 / neck 围绕；gold:true 为星盒稀有掉落款，不能用金币直接买 */
const PET_OUTFITS = [
  { id: 'hat',     cat: 'head', name: '探险家礼帽', emoji: '🎩', price: 120 },
  { id: 'crown',   cat: 'head', name: '星际皇冠',   emoji: '👑', price: 300, gold: true },
  { id: 'bow',     cat: 'head', name: '粉粉蝴蝶结', emoji: '🎀', price: 100 },
  { id: 'shades',  cat: 'face', name: '炫酷墨镜',   emoji: '🕶️', price: 150 },
  { id: 'starg',   cat: 'face', name: '星星眼镜',   emoji: '🤓', price: 180, gold: true },
  { id: 'scarf',   cat: 'neck', name: '暖暖红围巾', emoji: '🧣', price: 100 },
  { id: 'cape',    cat: 'neck', name: '机长披风',   emoji: '🦸', price: 250, gold: true },
  /* v35 扩充（星盒掉率下调后放慢收集节奏，装扮池同步扩大） */
  { id: 'party',   cat: 'head', name: '派对尖帽',   emoji: '🥳', price: 130 },
  { id: 'bunny',   cat: 'head', name: '兔兔耳朵',   emoji: '🐰', price: 160 },
  { id: 'helmet',  cat: 'head', name: '太空头盔',   emoji: '🪖', price: 200, gold: true },
  { id: 'phones',  cat: 'head', name: '太空耳机',   emoji: '🎧', price: 220, gold: true },
  { id: 'nose',    cat: 'face', name: '小丑圆鼻',   emoji: '🤡', price: 90 },
  { id: 'blush',   cat: 'face', name: '害羞腮红',   emoji: '😊', price: 80 },
  { id: 'tie',     cat: 'neck', name: '正式领带',   emoji: '👔', price: 140 },
  { id: 'bell',    cat: 'neck', name: '叮当铃铛',   emoji: '🔔', price: 110 },
  /* v36 新伙伴配套装扮（所有物种通用） */
  { id: 'fish',    cat: 'neck', name: '小鱼胸章',   emoji: '🐟', price: 150 },
  { id: 'leaf',    cat: 'head', name: '嫩叶头环',   emoji: '🌿', price: 160 },
  { id: 'ray',     cat: 'face', name: '彩虹镜片',   emoji: '🌈', price: 240, gold: true },
  /* v39 新一批装扮（四季/庆典主题，普通款继续用金币买，稀有款走星盒） */
  { id: 'santa',   cat: 'head', name: '圣诞红帽',   emoji: '🎅', price: 130 },
  { id: 'flower',  cat: 'head', name: '春日花环',   emoji: '🌸', price: 150 },
  { id: 'grad',    cat: 'head', name: '智慧博士帽', emoji: '🎓', price: 190 },
  { id: 'halo',    cat: 'head', name: '天使光环',   emoji: '😇', price: 220, gold: true },
  { id: 'heart',   cat: 'face', name: '爱心墨镜',   emoji: '💗', price: 170 },
  { id: 'sticker', cat: 'face', name: '星星贴纸',   emoji: '⭐', price: 60 },
  { id: 'bowtie',  cat: 'neck', name: '精神小领结', emoji: '💠', price: 90 },
  { id: 'boa',     cat: 'neck', name: '彩羽围脖',   emoji: '🪶', price: 180 },
  { id: 'medal',   cat: 'neck', name: '冠军奖牌',   emoji: '🥇', price: 210, gold: true },
  /* v41 万圣节限定（10/25~11/7 南瓜星盒掉落，过期绝版但永久保留；不可金币购买）
   * hween:true 标记限定池；首日打开 App 另白送南瓜头套 */
  { id: 'pumpkin', cat: 'head', name: '南瓜头套',   emoji: '🎃', price: 999, gold: true, hween: true },
  { id: 'witch',   cat: 'head', name: '女巫尖帽',   emoji: '🧙', price: 999, gold: true, hween: true },
  { id: 'bat',     cat: 'head', name: '蝙蝠发夹',   emoji: '🦇', price: 999, gold: true, hween: true },
  { id: 'horns',   cat: 'head', name: '小恶魔角',   emoji: '😈', price: 999, gold: true, hween: true },
  { id: 'ghost',   cat: 'neck', name: '幽灵小披风', emoji: '👻', price: 999, gold: true, hween: true },
  { id: 'basket',  cat: 'neck', name: '南瓜糖果篮', emoji: '🍬', price: 999, gold: true, hween: true }
];

/* 特权券预设：一键加入兑换商店（孩子用金币换家庭特权，零成本高激励） */
const PRIVILEGE_PACK = [
  { emoji: '🌙', name: '特权券 · 延后 15 分钟睡觉', cost: 60 },
  { emoji: '🍜', name: '特权券 · 今晚我选晚餐',     cost: 80 },
  { emoji: '♟️', name: '特权券 · 和爸妈玩一局桌游', cost: 100 },
  { emoji: '🧹', name: '特权券 · 免做一次家务',     cost: 120 },
  { emoji: '📺', name: '特权券 · 加 30 分钟动画片', cost: 150 },
  { emoji: '🎲', name: '特权券 · 决定周末全家活动', cost: 300 }
];

/* 段位体系：按累计已学单词数晋升（解决"学有余力"的成长目标） */
const RANKS = [
  { name: '见习飞行员', need: 0,   reward: 0   },
  { name: '飞行员',     need: 15,  reward: 30  },
  { name: '精英飞行员', need: 40,  reward: 50  },
  { name: '王牌飞行员', need: 80,  reward: 80  },
  { name: '星际指挥官', need: 150, reward: 120 }
];

/* 教材词包：外研版（新标准三起）四年级上册（2024审定）
 * 结构：每个 Module 一个包；条目里 phrase:true 表示词组（用"词块排序"挑战）
 * 待录入：家长提供课本单词表照片后逐 Module 填入，教材包会优先出题
 * 示例：
 * {
 *   id: 'wy4a-m1', textbook: true, name: '四上 M1', emoji: '🧭', color: '#5eead4',
 *   words: [
 *     { word: 'straight', zh: '直地，直线地', emoji: '⬆️', grade: 4, level: 2, ex: '...', exZh: '...' },
 *     { word: 'go straight on', zh: '直着走', emoji: '🧭', phrase: true, grade: 4, level: 2, ex: '...', exZh: '...' }
 *   ]
 * }
 */
/* ============================================================
 * 教材同步词包：外研版新标准（三年级起点）四年级上册 · 2025秋版
 * 按课本 Unit 1~6 录入（教材词每轮新词优先出 2 个）
 * 不设 grade（跟随当前教材学习，不受词汇范围限制）；phrase: true 走组装舱
 * ============================================================ */
const TEXTBOOK_PACKS = [
  {
    id: 'tb4u1', name: '四上U1 · I love sports', emoji: '⚽', color: '#4fd1ff', textbook: true,
    desc: 'Unit 1 爱运动',
    words: [
      { word: 'sport', zh: '体育运动', emoji: '🏅', level: 1, ex: 'My favourite sport is ping-pong.', exZh: '我最喜欢的运动是乒乓球。' },
      { word: 'jump', zh: '跳', emoji: '🤸', level: 1, ex: 'The rabbit can jump high.', exZh: '兔子能跳得很高。' },
      { word: 'high', zh: '高的；高地', emoji: '⬆️', level: 1, ex: 'The bird flies high.', exZh: '鸟飞得很高。' },
      { word: 'far', zh: '远的；远地', emoji: '🛫', level: 1, ex: 'My school is not far.', exZh: '我的学校不远。' },
      { word: 'ping-pong', zh: '乒乓球运动', emoji: '🏓', level: 1, ex: 'We play ping-pong after school.', exZh: '放学后我们打乒乓球。' },
      { word: 'volleyball', zh: '排球（运动）', emoji: '🏐', level: 2, ex: 'They play volleyball on the beach.', exZh: '他们在沙滩上打排球。' },
      { word: 'across', zh: '穿过；越过', emoji: '🛤️', level: 2, ex: 'Go across the street.', exZh: '穿过马路。' },
      { word: 'hope', zh: '希望', emoji: '🤞', level: 2, ex: 'I hope you are happy.', exZh: '希望你开心。' },
      { word: 'lose', zh: '输掉；失去', emoji: '😤', level: 3, ex: 'I don\'t want to lose the game.', exZh: '我不想输掉比赛。' },
      { word: 'because', zh: '因为', emoji: '🤔', level: 2, ex: 'I like summer because I can swim.', exZh: '我喜欢夏天，因为能游泳。' },
      { word: 'because of', zh: '因为（某人/某事）', emoji: '❓', level: 2, phrase: true },
      { word: 'cancer', zh: '癌（症）', emoji: '🎗️', level: 3 },
      { word: 'money', zh: '钱', emoji: '💰', level: 1, ex: 'I have some money.', exZh: '我有一些钱。' },
      { word: 'hard', zh: '努力地；困难的', emoji: '💪', level: 2, ex: 'Try hard!', exZh: '努力干！' },
      { word: 'kind', zh: '友好的；善良的', emoji: '😊', level: 1, ex: 'She is kind to us.', exZh: '她对我们很友善。' },
      { word: 'keep', zh: '保持；继续', emoji: '⏳', level: 2, ex: 'Keep running!', exZh: '继续跑！' },
      { word: 'month', zh: '月；一个月', emoji: '📅', level: 2, ex: 'There are twelve months in a year.', exZh: '一年有十二个月。' },
      { word: 'ill', zh: '生病的', emoji: '🤒', level: 2, ex: 'He is ill today.', exZh: '他今天生病了。' },
      { word: 'year', zh: '年', emoji: '📆', level: 1, ex: 'This year I am in Grade 4.', exZh: '今年我上四年级。' },
      { word: 'remember', zh: '记得；纪念', emoji: '🧠', level: 2, ex: 'I remember your name.', exZh: '我记得你的名字。' },
      { word: 'fail', zh: '失败', emoji: '😞', level: 3, ex: 'Don\'t be afraid to fail.', exZh: '别怕失败。' },
      { word: 'give', zh: '给', emoji: '🎁', level: 2, ex: 'Please give me the book.', exZh: '请给我那本书。' },
      { word: 'give up', zh: '放弃', emoji: '🛑', level: 2, phrase: true, ex: 'Never give up!', exZh: '永不放弃！' },
      { word: 'never', zh: '决不；永不', emoji: '🚫', level: 2, ex: 'I never give up.', exZh: '我从不放弃。' },
      { word: 'try', zh: '努力；尝试', emoji: '💪', level: 2, ex: 'Let me try.', exZh: '让我试试。' },
      { word: 'try your best', zh: '尽最大努力', emoji: '🌟', level: 2, phrase: true, ex: 'Try your best!', exZh: '尽你最大的努力！' },
      { word: 'star', zh: '明星；最出色者', emoji: '⭐', level: 1, ex: 'She is a star player.', exZh: '她是明星球员。' },
      { word: 'ability', zh: '才能；能力', emoji: '🧩', level: 3 },
      { word: 'player', zh: '运动员；选手', emoji: '🏀', level: 1, ex: 'He is a good player.', exZh: '他是个好球员。' },
      { word: 'at first', zh: '起初', emoji: '🎞️', level: 2, phrase: true }
    ]
  },
  {
    id: 'tb4u2', name: '四上U2 · Helping at home', emoji: '🧹', color: '#58e08a', textbook: true,
    desc: 'Unit 2 在家帮忙',
    words: [
      { word: 'phew', zh: '唷（松了口气）', emoji: '😮‍💨', level: 1, ex: 'Phew! We did it!', exZh: '唷！我们做到了！' },
      { word: 'wash', zh: '洗', emoji: '🧼', level: 1, ex: 'Wash your hands, please.', exZh: '请洗手。' },
      { word: 'dish', zh: '盘子；碟', emoji: '🍽️', level: 1, ex: 'I wash the dishes.', exZh: '我洗碗。' },
      { word: 'feed', zh: '喂养', emoji: '🍖', level: 1, ex: 'I feed my dog every day.', exZh: '我每天喂狗。' },
      { word: 'sweep', zh: '扫；打扫', emoji: '🧹', level: 2, ex: 'Sweep the floor, please.', exZh: '请扫地。' },
      { word: 'floor', zh: '地板；地面', emoji: '🟫', level: 2 },
      { word: 'rubbish', zh: '垃圾', emoji: '🗑️', level: 2, ex: 'Throw the rubbish away.', exZh: '把垃圾扔掉。' },
      { word: 'chore', zh: '家庭杂务', emoji: '🪣', level: 2, ex: 'I do chores on Sunday.', exZh: '我周日做家务。' },
      { word: 'to-do list', zh: '待办清单', emoji: '📝', level: 2, phrase: true },
      { word: 'may', zh: '可以（表示允许）', emoji: '✅', level: 2, ex: 'May I come in?', exZh: '我可以进来吗？' },
      { word: 'outside', zh: '在室外，在外面', emoji: '🏞️', level: 2, ex: 'Let\'s play outside.', exZh: '我们出去玩吧。' },
      { word: 'tidy', zh: '整理；收拾', emoji: '🗂️', level: 2, ex: 'Tidy your room.', exZh: '整理你的房间。' },
      { word: 'easy', zh: '容易的', emoji: '👌', level: 1, ex: 'It\'s easy for me.', exZh: '这对我来说很容易。' },
      { word: 'clean', zh: '弄干净；清洁', emoji: '🧽', level: 1, ex: 'Clean the desk, please.', exZh: '请擦桌子。' },
      { word: 'woof', zh: '汪汪（狗叫声）', emoji: '🐶', level: 1 },
      { word: 'job', zh: '任务；事情', emoji: '🧑‍💼', level: 1 },
      { word: 'Good job!', zh: '干得好！真不错！', emoji: '🎉', level: 1, phrase: true },
      { word: 'dirty', zh: '脏的', emoji: '💩', level: 2, ex: 'My shoes are dirty.', exZh: '我的鞋脏了。' },
      { word: 'desk', zh: '书桌', emoji: '🪑', level: 1, ex: 'My books are on the desk.', exZh: '我的书在书桌上。' },
      { word: 'wall', zh: '墙', emoji: '🧱', level: 1, ex: 'The map is on the wall.', exZh: '地图在墙上。' },
      { word: 'again', zh: '又；再一次', emoji: '🔁', level: 1, ex: 'Say it again, please.', exZh: '请再说一遍。' },
      { word: 'also', zh: '还；也', emoji: '➕', level: 2, ex: 'I also like music.', exZh: '我也喜欢音乐。' },
      { word: 'sunshine', zh: '阳光', emoji: '☀️', level: 2 },
      { word: 'sometimes', zh: '有时', emoji: '🤷', level: 2, ex: 'Sometimes I read at night.', exZh: '我有时晚上读书。' },
      { word: 'feel', zh: '感受到；觉得', emoji: '🫶', level: 2, ex: 'I feel happy.', exZh: '我感到开心。' },
      { word: 'tired', zh: '疲惫的，累的', emoji: '😴', level: 2, ex: 'I am tired.', exZh: '我累了。' },
      { word: 'helpful', zh: '乐于助人的', emoji: '🙋', level: 2, ex: 'He is a helpful boy.', exZh: '他是个乐于助人的男孩。' },
      { word: 'warm', zh: '（使）温暖', emoji: '☕', level: 2 },
      { word: 'warm up', zh: '热身；变暖', emoji: '🔥', level: 2, phrase: true },
      { word: 'water', zh: '给……浇水', emoji: '💦', level: 2, ex: 'I water the flowers.', exZh: '我浇花。' },
      { word: 'yard', zh: '庭院', emoji: '🏡', level: 2 },
      { word: 'helper', zh: '帮手；助手', emoji: '🦸', level: 2 },
      { word: 'pick', zh: '采，摘', emoji: '✋', level: 2, ex: 'Pick some apples.', exZh: '摘些苹果。' },
      { word: 'pig', zh: '猪', emoji: '🐷', level: 1 },
      { word: 'cow', zh: '奶牛', emoji: '🐮', level: 1 },
      { word: 'cut', zh: '修剪；切', emoji: '✂️', level: 2, ex: 'Cut the grass.', exZh: '修剪草坪。' },
      { word: 'grass', zh: '草地；草', emoji: '🌿', level: 2 },
      { word: 'surprise', zh: '惊喜', emoji: '🎊', level: 2 }
    ]
  },
  {
    id: 'tb4u3', name: '四上U3 · What\'s the weather like?', emoji: '⛅', color: '#ffd166', textbook: true,
    desc: 'Unit 3 天气怎么样',
    words: [
      { word: 'weather', zh: '天气', emoji: '⛅', level: 1, ex: 'What\'s the weather like today?', exZh: '今天天气怎么样？' },
      { word: 'sunny', zh: '阳光充足的', emoji: '☀️', level: 1 },
      { word: 'cloud', zh: '云', emoji: '☁️', level: 1 },
      { word: 'cloudy', zh: '多云的，阴天的', emoji: '🌥️', level: 1 },
      { word: 'wind', zh: '风', emoji: '🌬️', level: 1 },
      { word: 'windy', zh: '风大的；多风的', emoji: '🍃', level: 1 },
      { word: 'rain', zh: '雨；下雨', emoji: '💧', level: 1 },
      { word: 'rainy', zh: '多雨的', emoji: '🌧️', level: 1 },
      { word: 'snow', zh: '雪；下雪', emoji: '❄️', level: 1 },
      { word: 'snowy', zh: '下雪的', emoji: '🌨️', level: 2 },
      { word: 'cold', zh: '冷的，寒冷的', emoji: '🥶', level: 1 },
      { word: 'hot', zh: '热的', emoji: '🥵', level: 1 },
      { word: 'cool', zh: '凉爽的', emoji: '😎', level: 2 },
      { word: 'storm', zh: '暴风雨', emoji: '⛈️', level: 3 },
      { word: 'shine', zh: '照耀', emoji: '✨', level: 2 },
      { word: 'sun', zh: '太阳', emoji: '🌞', level: 1 },
      { word: 'blow', zh: '吹，刮', emoji: '💨', level: 2 },
      { word: 'inside', zh: '在里面', emoji: '🏠', level: 2 },
      { word: 'by', zh: '经过', emoji: '🚶', level: 2 },
      { word: 'any', zh: '任何一个', emoji: '🔢', level: 2, ex: 'Do you have any milk?', exZh: '你有牛奶吗？' },
      { word: 'or', zh: '或者', emoji: '❓', level: 2, ex: 'Tea or milk?', exZh: '茶还是牛奶？' },
      { word: 'enjoy', zh: '享受……的乐趣', emoji: '😄', level: 2, ex: 'Enjoy the game!', exZh: '享受比赛吧！' },
      { word: 'diary', zh: '日记', emoji: '📔', level: 2, ex: 'I write in my diary.', exZh: '我写日记。' },
      { word: 'teacher', zh: '教师，老师', emoji: '👩‍🏫', level: 2 },
      { word: 'taste', zh: '有……的味道；品尝', emoji: '👅', level: 2, ex: 'The apples taste sweet.', exZh: '苹果尝起来很甜。' },
      { word: 'ice cream', zh: '冰激凌，雪糕', emoji: '🍦', level: 2, phrase: true },
      { word: 'real', zh: '真的，真正的', emoji: '🆗', level: 2 },
      { word: 'later', zh: '之后，稍后', emoji: '⏰', level: 2, ex: 'See you later.', exZh: '回头见。' },
      { word: 'coat', zh: '外套', emoji: '🧥', level: 3 },
      { word: 'turn', zh: '转身；转动', emoji: '🔄', level: 2, ex: 'Turn around!', exZh: '转个圈！' },
      { word: 'turn on', zh: '打开', emoji: '💡', level: 2, phrase: true, ex: 'Turn on the TV, please.', exZh: '请打开电视。' },
      { word: 'TV', zh: '电视', emoji: '📺', level: 1 },
      { word: 'report', zh: '报道', emoji: '📰', level: 2 }
    ]
  },
  {
    id: 'tb4u4', name: '四上U4 · Wonderful seasons', emoji: '🍂', color: '#ff8fab', textbook: true,
    desc: 'Unit 4 精彩四季',
    words: [
      { word: 'season', zh: '季节', emoji: '🍂', level: 1 },
      { word: 'spring', zh: '春天，春季', emoji: '🌸', level: 1, ex: 'Spring is warm.', exZh: '春天很温暖。' },
      { word: 'summer', zh: '夏天，夏季', emoji: '🩳', level: 1, ex: 'I can swim in summer.', exZh: '夏天我能游泳。' },
      { word: 'autumn', zh: '秋天，秋季', emoji: '🍁', level: 1 },
      { word: 'winter', zh: '冬天，冬季', emoji: '⛄', level: 1, ex: 'It is cold in winter.', exZh: '冬天很冷。' },
      { word: 'favourite', zh: '最喜欢的', emoji: '❤️', level: 2, ex: 'My favourite season is autumn.', exZh: '我最喜欢的季节是秋天。' },
      { word: 'birthday', zh: '生日', emoji: '🎂', level: 1, ex: 'Happy birthday to you!', exZh: '祝你生日快乐！' },
      { word: 'fly', zh: '飞；放飞', emoji: '🕊️', level: 1, ex: 'Birds fly in the sky.', exZh: '鸟在天上飞。' },
      { word: 'fly kites', zh: '放风筝', emoji: '🪁', level: 1, phrase: true },
      { word: 'snowstorm', zh: '雪暴，暴风雪', emoji: '🌪️', level: 3 },
      { word: 'beach', zh: '海滩，沙滩', emoji: '🏖️', level: 1, ex: 'We play on the beach.', exZh: '我们在沙滩上玩。' },
      { word: 'sea', zh: '海，海洋', emoji: '🌊', level: 1 },
      { word: 'equator', zh: '赤道', emoji: '🌍', level: 3 },
      { word: 'round', zh: '循环地；圆的', emoji: '⭕', level: 2 },
      { word: 'all year round', zh: '全年', emoji: '🔄', level: 2, phrase: true },
      { word: 'quite', zh: '非常，十分', emoji: '💯', level: 2 },
      { word: 'join', zh: '参与，加入', emoji: '🤝', level: 2, ex: 'Join us!', exZh: '加入我们吧！' }
    ]
  },
  {
    id: 'tb4u5', name: '四上U5 · Let\'s go!', emoji: '🚌', color: '#b28dff', textbook: true,
    desc: 'Unit 5 出发吧',
    words: [
      { word: 'bus', zh: '公交车，公共汽车', emoji: '🚌', level: 1, ex: 'I go to school by bus.', exZh: '我坐公交上学。' },
      { word: 'car', zh: '小汽车', emoji: '🚗', level: 1 },
      { word: 'train', zh: '火车，列车', emoji: '🚆', level: 1, ex: 'The train is fast.', exZh: '火车很快。' },
      { word: 'city', zh: '城市', emoji: '🏙️', level: 1 },
      { word: 'town', zh: '镇，城镇', emoji: '🏘️', level: 1 },
      { word: 'ship', zh: '大船', emoji: '🚢', level: 1 },
      { word: 'plane', zh: '飞机', emoji: '✈️', level: 1, ex: 'The plane is in the sky.', exZh: '飞机在天上。' },
      { word: 'sky', zh: '天，天空', emoji: '🌌', level: 1 },
      { word: 'place', zh: '地方，地点', emoji: '📍', level: 2 },
      { word: 'near', zh: '（距离）近的', emoji: '📏', level: 2, ex: 'The park is near my home.', exZh: '公园在我家附近。' },
      { word: 'travel', zh: '旅行', emoji: '🧳', level: 2, ex: 'We travel by train.', exZh: '我们坐火车旅行。' },
      { word: 'way', zh: '路；方式', emoji: '🛣️', level: 2 },
      { word: 'picnic', zh: '野餐', emoji: '🧺', level: 1, ex: 'We have a picnic in the park.', exZh: '我们在公园野餐。' },
      { word: 'minute', zh: '分钟', emoji: '⏱️', level: 1, ex: 'Wait a minute!', exZh: '等一下！' },
      { word: 'wear', zh: '穿；戴', emoji: '👕', level: 2, ex: 'Wear your coat.', exZh: '穿上你的外套。' },
      { word: 'live', zh: '住，居住', emoji: '🔑', level: 2, ex: 'I live in Beijing.', exZh: '我住在北京。' },
      { word: 'away', zh: '离开，相距', emoji: '↔️', level: 2 },
      { word: 'truck', zh: '货车，卡车', emoji: '🚚', level: 2 },
      { word: 'bamboo', zh: '竹，竹子', emoji: '🎍', level: 2 },
      { word: 'bike', zh: '自行车', emoji: '🚲', level: 1, ex: 'I ride my bike to school.', exZh: '我骑自行车上学。' },
      { word: 'ring', zh: '（钟、铃）鸣响', emoji: '🔔', level: 2, ex: 'The bell rings.', exZh: '铃响了。' },
      { word: 'beep', zh: '（汽车喇叭）嘟嘟响', emoji: '📢', level: 2 },
      { word: 'subway', zh: '地铁', emoji: '🚇', level: 2 },
      { word: 'whoosh', zh: '呼地飞快移动', emoji: '🛸', level: 3 },
      { word: 'tram', zh: '有轨电车', emoji: '🚋', level: 2 },
      { word: 'chug', zh: '突突地缓慢前进', emoji: '🚂', level: 3 },
      { word: 'airport', zh: '机场', emoji: '🛫', level: 2 }
    ]
  },
  {
    id: 'tb4u6', name: '四上U6 · Find your way', emoji: '🗺️', color: '#7d6bff', textbook: true,
    desc: 'Unit 6 找路',
    words: [
      { word: 'wheel', zh: '车轮', emoji: '🛞', level: 1 },
      { word: 'left', zh: '向左，朝左', emoji: '⬅️', level: 1, ex: 'Turn left at the school.', exZh: '在学校那里左转。' },
      { word: 'straight', zh: '笔直地', emoji: '➡️', level: 1, ex: 'Go straight on.', exZh: '直走。' },
      { word: 'library', zh: '图书室；图书馆', emoji: '📚', level: 2, ex: 'I read in the library.', exZh: '我在图书馆看书。' },
      { word: 'centre', zh: '中心', emoji: '🎯', level: 2 },
      { word: 'cinema', zh: '电影院', emoji: '🎬', level: 2, ex: 'We go to the cinema.', exZh: '我们去看电影。' },
      { word: 'hospital', zh: '医院', emoji: '🏥', level: 2 },
      { word: 'supermarket', zh: '超市', emoji: '🛒', level: 1, ex: 'Mum buys food at the supermarket.', exZh: '妈妈在超市买食物。' },
      { word: 'museum', zh: '博物馆，博物院', emoji: '🏛️', level: 2 },
      { word: 'tomorrow', zh: '明天', emoji: '🌅', level: 2, ex: 'See you tomorrow.', exZh: '明天见。' },
      { word: 'woman', zh: '成年女子，妇女', emoji: '👩', level: 2 },
      { word: 'wish', zh: '愿望', emoji: '🌠', level: 2 },
      { word: 'step', zh: '步；一步的距离', emoji: '👣', level: 2 },
      { word: 'own', zh: '自己的', emoji: '🫵', level: 3 },
      { word: "on one's own", zh: '独立地', emoji: '🧍', level: 3, phrase: true },
      { word: 'cross', zh: '横穿', emoji: '🚸', level: 2, ex: 'Cross the road carefully.', exZh: '小心过马路。' },
      { word: 'careful', zh: '谨慎的，小心的', emoji: '🧐', level: 2 },
      { word: 'be careful', zh: '当心，小心', emoji: '⚠️', level: 2, phrase: true },
      { word: 'underground', zh: '在地面下；地铁', emoji: '🌑', level: 3 },
      { word: 'excuse', zh: '原谅', emoji: '🙌', level: 3 },
      { word: 'excuse me', zh: '打扰一下', emoji: '🙋‍♂️', level: 3, phrase: true },
      { word: 'true', zh: '真实的', emoji: '✔️', level: 3 }
    ]
  }
];

/* 宠物台词（按场景随机） */
const PET_LINES = {
  idle: [
    '今天也一起去冒险吧！',
    '我对词汇量进行了一次扫描，你越来越强了！',
    '听说是你昨天又坚持打卡了？佩服佩服。',
    '肚子……啊不，电池有点馋能量块了。'
  ],
  hungry: [
    '我有金币可以换能量块啦，喂喂我嘛！',
    '能量块！能量块！能量块！'
  ],
  praise: [
    '太厉害了！今天的任务全部完成！',
    '日志已记录：小宇航员今天超棒！',
    '又变强了一点！我为你骄傲！'
  ],
  sleepy: [
    '（哈欠……我的电量快用完了，明天见）',
    '休眠程序启动中……晚安，小宇航员。'
  ],
  feed: [
    '嘎嘣脆！能量恢复！',
    '谢谢投喂！感觉能绕地球一圈！',
    '叮！能量 +10086！'
  ]
};

/* 鼓励语（拼写成功时漂浮） */
const PRAISE_WORDS = ['太棒了!', '完美!', '好厉害!', '漂亮!', '没错!', '集齐能量!'];

/* ============================================================
 * 自然拼读词族（拼读星系）：同族词尾发音相同，练"听音辨词、见词能读"
 * 题目由 ui-phonics.js 按词族程序生成：听音选词 / 找出不同类 / 押韵选择
 * 字段：id 词族标识 · name 展示名 · emoji · words 同族词（首字母尽量不同，
 *       听音题才分得清）· sound 结尾发音 · rule 给孩子的规律讲解
 * 注意：sound 相同的词族不会在同一组里碰面（否则"找不同/押韵"会歧义）
 * ============================================================ */
const WORD_FAMILIES = [
  /* ---- 短元音词族 ---- */
  { id: 'at', name: '-at 家族', emoji: '🐱', sound: '/æt/', rule: 'a 后面只跟一个辅音，读短音"爱不住嘴"的 /æ/。', words: ['cat', 'hat', 'bat', 'mat', 'rat', 'sat'] },
  { id: 'an', name: '-an 家族', emoji: '👋', sound: '/æn/', rule: 'an 读 /æn/，和 at 是短元音表兄弟。', words: ['man', 'fan', 'pan', 'van', 'ran'] },
  { id: 'ap', name: '-ap 家族', emoji: '🗺️', sound: '/æp/', rule: 'ap 读 /æp/，嘴唇先大开再合上。', words: ['cap', 'map', 'nap', 'lap', 'tap'] },
  { id: 'ip', name: '-ip 家族', emoji: '💋', sound: '/ɪp/', rule: 'i 读短音 /ɪ/，小声快速的"伊"。', words: ['lip', 'rip', 'sip', 'tip', 'zip'] },
  { id: 'og', name: '-og 家族', emoji: '🐸', sound: '/ɒg/', rule: 'o 读短音 /ɒ/，嘴巴圆圆的。', words: ['dog', 'log', 'fog', 'jog', 'frog'] },
  { id: 'ug', name: '-ug 家族', emoji: '🐛', sound: '/ʌg/', rule: 'u 读短音 /ʌ/，声音从嗓子眼出来。', words: ['bug', 'hug', 'mug', 'rug', 'jug'] },
  { id: 'et', name: '-et 家族', emoji: '🪰', sound: '/et/', rule: 'et 读 /et/，又轻又快。', words: ['get', 'net', 'pet', 'vet', 'wet', 'jet'] },
  { id: 'en', name: '-en 家族', emoji: '✏️', sound: '/en/', rule: 'en 读 /en/，鼻子跟着哼一声。', words: ['hen', 'pen', 'ten', 'men'] },
  { id: 'op', name: '-op 家族', emoji: '🎩', sound: '/ɒp/', rule: 'op 读 /ɒp/，像突然想起"哦！"', words: ['top', 'hop', 'mop', 'pop', 'cop'] },
  { id: 'un', name: '-un 家族', emoji: '☀️', sound: '/ʌn/', rule: 'un 读 /ʌn/，和 ug 是邻居。', words: ['sun', 'run', 'fun', 'bun'] },
  { id: 'ell', name: '-ell 家族', emoji: '🔔', sound: '/el/', rule: 'ell 读 /el/，铃儿叮当响。', words: ['bell', 'well', 'tell', 'sell', 'yell'] },
  { id: 'ill', name: '-ill 家族', emoji: '💊', sound: '/ɪl/', rule: 'ill 读 /ɪl/，舌头轻轻抵住。', words: ['bill', 'fill', 'hill', 'will', 'pill'] },
  { id: 'and', name: '-and 家族', emoji: '🤝', sound: '/ænd/', rule: 'and 读 /ænd/，d 轻轻带过。', words: ['hand', 'sand', 'land', 'band', 'stand'] },
  { id: 'est', name: '-est 家族', emoji: '🪹', sound: '/est/', rule: 'est 读 /est/，鸟巢藏在最高处。', words: ['best', 'nest', 'rest', 'test', 'west', 'chest'] },
  { id: 'ump', name: '-ump 家族', emoji: '🦘', sound: '/ʌmp/', rule: 'ump 读 /ʌmp/，袋鼠"嘭"地跳一下。', words: ['jump', 'bump', 'lump', 'pump', 'dump'] },
  { id: 'ush', name: '-ush 家族', emoji: '🤫', sound: '/ʊʃ/', rule: 'ush 读 /ʊʃ/，像让人安静的"嘘"。', words: ['brush', 'rush', 'hush', 'crush'] },

  /* ---- 长元音 / 魔法 e ---- */
  { id: 'ake', name: '-ake 家族', emoji: '🍰', sound: '/eɪk/', rule: 'a 后面跟着不发音的 e（魔法 e），a 就大声读自己的名字 /eɪ/。', words: ['cake', 'lake', 'make', 'take', 'snake', 'bake'] },
  { id: 'ide', name: '-ide 家族', emoji: '🚲', sound: '/aɪd/', rule: '魔法 e 让 i 读 /aɪ/，骑车冲下山坡。', words: ['ride', 'hide', 'side', 'wide', 'tide'] },
  { id: 'oke', name: '-oke 家族', emoji: '💨', sound: '/əʊk/', rule: 'oke 读 /əʊk/，魔法 e 把 o 拉长。', words: ['woke', 'coke', 'joke', 'broke', 'smoke'] },
  { id: 'ee', name: '-ee 家族', emoji: '🌳', sound: '/iː/', rule: '两个 e 手拉手，读长音 /iː/，像大树说"咦——"', words: ['tree', 'bee', 'feet', 'green', 'meet'] },
  { id: 'ea', name: '-ea 家族', emoji: '🍵', sound: '/iː/', rule: 'ea 也常读 /iː/，和 ee 是一对好朋友。', words: ['sea', 'tea', 'read', 'meat', 'beat'] },
  { id: 'ay', name: '-ay 家族', emoji: '🎂', sound: '/eɪ/', rule: 'ay 站在词尾，读 /eɪ/，和字母 a 的名字一样。', words: ['day', 'say', 'play', 'way', 'may', 'hay', 'gray'] },
  { id: 'ai', name: '-ai 家族', emoji: '🌧️', sound: '/eɪ/', rule: 'ai 站在词中间，也读 /eɪ/，雨点打伞"哗啦"。', words: ['rain', 'train', 'wait', 'paint', 'mail'] },
  { id: 'y', name: '-y 家族', emoji: '🪁', sound: '/aɪ/', rule: 'y 站在词尾，大声读 /aɪ/，风筝飞上天。', words: ['my', 'fly', 'try', 'sky', 'cry', 'by', 'why'] },
  { id: 'ie', name: '-ie 家族', emoji: '🥧', sound: '/aɪ/', rule: 'ie 在词尾读 /aɪ/，派饼真好吃。', words: ['pie', 'tie', 'lie', 'die'] },
  { id: 'oat', name: '-oat 家族', emoji: '⛵', sound: '/əʊt/', rule: 'oa 读 /əʊ/，小船划开波浪。', words: ['boat', 'coat', 'goat', 'float', 'moat'] },
  { id: 'old', name: '-old 家族', emoji: '🧊', sound: '/əʊld/', rule: 'old 读 /əʊld/，冰冰凉凉。', words: ['cold', 'gold', 'old', 'told', 'hold', 'fold', 'sold'] },
  { id: 'ind', name: '-ind 家族', emoji: '🔍', sound: '/aɪnd/', rule: 'i 后面跟着 nd，读 /aɪnd/，找到啦！', words: ['find', 'kind', 'mind', 'behind'] },

  /* ---- 元音组合 / 双元音 ---- */
  { id: 'ight', name: '-ight 家族', emoji: '🌙', sound: '/aɪt/', rule: 'igh 三兄弟一起发 /aɪ/，gh 不发音。', words: ['light', 'night', 'right', 'bright', 'might', 'tight'] },
  { id: 'ow-au', name: '-ow 嗷呜家族', emoji: '🐄', sound: '/aʊ/', rule: 'ow 读 /aʊ/，像牛叫"哞——呜"', words: ['cow', 'how', 'now', 'bow', 'wow'] },
  { id: 'ow-oh', name: '-ow 哦家族', emoji: '❄️', sound: '/əʊ/', rule: 'ow 读 /əʊ/，把声音拖得长长的。', words: ['snow', 'blow', 'grow', 'know', 'window', 'yellow'] },
  { id: 'oo-long', name: '-oo 长音家族', emoji: '🐘', sound: '/uː/', rule: '两个 o 读长音 /uː/，像大象呜——叫。', words: ['zoo', 'too', 'food', 'moon', 'room'] },
  { id: 'oo-short', name: '-oo 短音家族', emoji: '📕', sound: '/ʊ/', rule: 'book 里的 oo 读短音 /ʊ/，又短又快。', words: ['book', 'look', 'cook', 'hook', 'foot'] },
  { id: 'ou', name: '-ou 家族', emoji: '🏠', sound: '/aʊ/', rule: 'ou 读 /aʊ/，看到房子"哇"地叫。', words: ['house', 'mouse', 'out', 'shout', 'about', 'cloud'] },
  { id: 'oi', name: '-oi 家族', emoji: '🪙', sound: '/ɔɪ/', rule: 'oi 读 /ɔɪ/，硬币叮叮落进口袋。', words: ['coin', 'oil', 'boil', 'soil', 'point'] },
  { id: 'aw', name: '-aw 家族', emoji: '👀', sound: '/ɔː/', rule: 'aw 读 /ɔː/，像看到惊奇的东西"噢"。', words: ['saw', 'draw', 'law', 'paw'] },
  { id: 'ear', name: '-ear 家族', emoji: '👂', sound: '/ɪə/', rule: 'ear 读 /ɪə/，耳朵就在脑袋两边。', words: ['ear', 'near', 'hear', 'year', 'bear'] },
  { id: 'ew', name: '-ew 家族', emoji: '💧', sound: '/juː/', rule: 'ew 读 /juː/，露珠新鲜又干净。', words: ['new', 'few', 'dew', 'blew', 'grew'] },
  { id: 'ue', name: '-ue 家族', emoji: '🔵', sound: '/uː/', rule: 'ue 读 /uː/，蓝色蓝得发亮。', words: ['blue', 'glue', 'true', 'due', 'sue'] },

  /* ---- 辅音组合 ---- */
  { id: 'ch', name: 'ch 家族', emoji: '🪑', sound: '/tʃ/', rule: 'ch 读 /tʃ/，像小火车"嚓嚓嚓"。', words: ['chair', 'lunch', 'much', 'rich'] },
  { id: 'sh', name: 'sh 家族', emoji: '🐟', sound: '/ʃ/', rule: 'sh 读 /ʃ/，像让人安静的"嘘——"。', words: ['ship', 'shop', 'sheep', 'shoe', 'fish', 'wash'] },
  { id: 'th-q', name: 'th 清音家族', emoji: '🌪️', sound: '/θ/', rule: 'th 咬住舌尖送气，读 /θ/（嘘——）。', words: ['three', 'thin', 'thick', 'think', 'thank'] },
  { id: 'th-z', name: 'th 浊音家族', emoji: '🧸', sound: '/ð/', rule: 'th 咬住舌尖不送气，读 /ð/（嗯——）。', words: ['this', 'that', 'them', 'then', 'those'] },
  { id: 'ph', name: 'ph 家族', emoji: '☎️', sound: '/f/', rule: 'ph 两个字读 /f/，和 f 一个音。', words: ['phone', 'photo', 'dolphin', 'graph'] },
  { id: 'ck', name: '-ck 家族', emoji: '🦆', sound: '/k/', rule: 'ck 站在短元音后面，读 /k/，鸭子嘎嘎叫。', words: ['duck', 'sock', 'black', 'neck', 'rock', 'kick'] },
  { id: 'nk', name: '-nk 家族', emoji: '🥤', sound: '/ŋk/', rule: 'nk 读 /ŋk/，鼻子帮忙再 k 一下。', words: ['pink', 'drink', 'bank', 'trunk'] },
  { id: 'ing', name: '-ing 家族', emoji: '👑', sound: '/ɪŋ/', rule: 'ing 读 /ɪŋ/，国王唱歌鼻子响。', words: ['sing', 'king', 'ring', 'morning', 'wing'] },
  { id: 'all', name: '-all 家族', emoji: '🏀', sound: '/ɔːl/', rule: 'all 读 /ɔːl/，嘴先圆再收，球砰砰跳。', words: ['ball', 'tall', 'wall', 'small', 'call', 'fall', 'hall'] },
  { id: 'ar', name: '-ar 家族', emoji: '🚗', sound: '/ɑː/', rule: 'ar 读 /ɑː/，像医生让张嘴"啊——"。', words: ['car', 'star', 'far', 'jar', 'barn'] },
  { id: 'or', name: '-or 家族', emoji: '🐴', sound: '/ɔː/', rule: 'or 读 /ɔː/，小马跑起来"哦——"。', words: ['for', 'horse', 'corn', 'born', 'storm'] },
  { id: 'er', name: '-er 家族', emoji: '💧', sound: '/ə/', rule: '词尾的 er 轻轻读 /ə/，一带而过。', words: ['water', 'tiger', 'dinner', 'letter', 'her'] },
  { id: 'ir', name: '-ir 家族', emoji: '🐦', sound: '/ɜː/', rule: 'ir 读 /ɜː/，小鸟歪头"儿——"。', words: ['bird', 'girl', 'shirt', 'first', 'third'] },
  { id: 'ur', name: '-ur 家族', emoji: '🐢', sound: '/ɜː/', rule: 'ur 也读 /ɜː/，和 ir 是同音伙伴。', words: ['turn', 'burn', 'fur', 'nurse', 'hurt'] }
];

/* ============================================================
 * 拼读词族中文小词典（v38）：WORD_FAMILIES 里全部范词的中文释义，
 * 拼读星系"规律小课堂"展示范词时同步显示中文，帮孩子知道读的是什么词。
 * 只作展示用，不影响出题；查不到的词不显示中文。
 * ============================================================ */
const PHONICS_ZH = {
  /* -at / -an / -ap */
  cat: '猫', hat: '帽子', bat: '蝙蝠', mat: '垫子', rat: '老鼠', sat: '坐（过去式）',
  man: '男人', fan: '风扇', pan: '平底锅', van: '厢式车', ran: '跑（过去式）',
  cap: '鸭舌帽', map: '地图', nap: '小睡', lap: '膝上', tap: '水龙头',
  /* -ip / -og / -ug */
  lip: '嘴唇', rip: '撕开', sip: '小口喝', tip: '尖端', zip: '拉链',
  dog: '狗', log: '原木', fog: '雾', jog: '慢跑', frog: '青蛙',
  bug: '小虫子', hug: '抱一抱', mug: '大杯子', rug: '小地毯', jug: '水壶',
  /* -et / -en / -op /-un */
  get: '得到', net: '网', pet: '宠物', vet: '兽医', wet: '湿的', jet: '喷气式飞机',
  hen: '母鸡', pen: '钢笔', ten: '十', men: '男人们',
  top: '顶部', hop: '单脚跳', mop: '拖把', pop: '砰', cop: '警察',
  sun: '太阳', run: '跑', fun: '乐趣', bun: '小圆面包',
  /* -ell / -ill / -and / -est / -ump / -ush */
  bell: '铃铛', well: '好；水井', tell: '告诉', sell: '卖', yell: '大喊',
  bill: '账单', fill: '装满', hill: '小山', will: '将要', pill: '药丸',
  hand: '手', sand: '沙子', land: '陆地', band: '乐队', stand: '站立',
  best: '最好的', nest: '鸟巢', rest: '休息', test: '测验', west: '西方', chest: '胸口',
  jump: '跳', bump: '碰撞', lump: '肿块', pump: '打气筒', dump: '倒掉',
  brush: '刷子', rush: '冲', hush: '嘘', crush: '压碎',
  /* 长元音 / 魔法 e */
  cake: '蛋糕', lake: '湖', make: '制作', take: '拿', snake: '蛇', bake: '烤',
  ride: '骑', hide: '躲', side: '边', wide: '宽的', tide: '潮水',
  woke: '醒来（过去式）', coke: '可乐', joke: '笑话', broke: '坏了（过去式）', smoke: '烟',
  tree: '树', bee: '蜜蜂', feet: '脚', green: '绿色', meet: '遇见',
  sea: '大海', tea: '茶', read: '读', meat: '肉', beat: '节拍',
  day: '天', say: '说', play: '玩', way: '路', may: '可以', hay: '干草', gray: '灰色',
  rain: '雨', train: '火车', wait: '等待', paint: '颜料', mail: '邮件',
  my: '我的', fly: '飞', try: '尝试', sky: '天空', cry: '哭', by: '通过', why: '为什么',
  pie: '派', tie: '领带', lie: '躺', die: '死',
  boat: '小船', coat: '外套', goat: '山羊', float: '漂浮', moat: '护城河',
  cold: '冷', gold: '金子', old: '旧的', told: '告诉（过去式）', hold: '握住', fold: '折叠', sold: '卖出（过去式）',
  find: '找到', kind: '友好的', mind: '介意', behind: '在后面',
  /* 元音组合 / 双元音 */
  light: '灯', night: '夜晚', right: '对的', bright: '明亮的', might: '可能', tight: '紧的',
  cow: '奶牛', how: '怎么', now: '现在', bow: '鞠躬', wow: '哇',
  snow: '雪', blow: '吹', grow: '生长', know: '知道', window: '窗户', yellow: '黄色',
  zoo: '动物园', too: '也', food: '食物', moon: '月亮', room: '房间',
  book: '书', look: '看', cook: '做饭', hook: '挂钩', foot: '脚',
  house: '房子', mouse: '老鼠', out: '外面', shout: '喊叫', about: '关于', cloud: '云',
  coin: '硬币', oil: '油', boil: '煮沸', soil: '土壤', point: '指',
  saw: '看见（过去式）', draw: '画', law: '法律', paw: '爪子',
  ear: '耳朵', near: '附近', hear: '听见', year: '年', bear: '熊',
  new: '新的', few: '很少', dew: '露水', blew: '吹（过去式）', grew: '生长（过去式）',
  blue: '蓝色', glue: '胶水', true: '真的', due: '到期', sue: '起诉',
  /* 辅音组合 */
  chair: '椅子', lunch: '午饭', much: '许多', rich: '富有的',
  ship: '轮船', shop: '商店', sheep: '绵羊', shoe: '鞋', fish: '鱼', wash: '洗',
  three: '三', thin: '瘦的', thick: '厚的', think: '想', thank: '谢谢',
  this: '这个', that: '那个', them: '他们', then: '然后', those: '那些',
  phone: '电话', photo: '照片', dolphin: '海豚', graph: '图表',
  duck: '鸭子', sock: '袜子', black: '黑色', neck: '脖子', rock: '岩石', kick: '踢',
  pink: '粉色', drink: '喝', bank: '银行', trunk: '树干',
  sing: '唱歌', king: '国王', ring: '戒指', morning: '早晨', wing: '翅膀',
  ball: '球', tall: '高的', wall: '墙', small: '小的', call: '打电话', fall: '落下', hall: '大厅',
  car: '小汽车', star: '星星', far: '远', jar: '罐子', barn: '谷仓',
  for: '为了', horse: '马', corn: '玉米', born: '出生', storm: '暴风雨',
  water: '水', tiger: '老虎', dinner: '晚饭', letter: '信', her: '她的',
  bird: '鸟', girl: '女孩', shirt: '衬衫', first: '第一', third: '第三',
  turn: '转', burn: '燃烧', fur: '皮毛', nurse: '护士', hurt: '受伤'
};
/* 拼读范词查中文：查不到返回空串（界面不显示） */
function phZh(word) {
  return (typeof PHONICS_ZH !== 'undefined' && PHONICS_ZH[String(word).toLowerCase()]) || '';
}

/* ============================================================
 * 英语每日小短文（拔高加餐，不占每日任务）
 * 一天推荐一篇；r01~r06 同步四上教材话题，r07 起为五/六年级水平
 * 每篇 2 道判断（T/F）+ 2 道选词填空，全英文作答；gloss 为难词中文注释；
 * zh 为全文中文翻译、notes 为重点词汇词组解析（答完题在结算页展示）
 * ============================================================ */
const ENGLISH_READINGS = [
  {
    id: 'r01', title: 'A Happy Sunday', emoji: '🌅', level: '四上同步',
    text: 'Tom gets up at seven. He feeds his dog Lucky and waters the flowers. Then he helps Mum wash the dishes. Mum says, "Good job!" After that, he rides his bike to the park with his friend Amy.',
    gloss: 'waters 浇水 · rides 骑',
    zh: '汤姆七点起床。他给小狗乐奇喂食，还浇了花。然后他帮妈妈洗碗。妈妈说："干得好！"之后，他和朋友艾米一起骑自行车去公园。',
    notes: [
      { w: 'feeds his dog', zh: '喂他的狗（feed 喂养）' },
      { w: 'waters the flowers', zh: '浇花（water 也能作动词：浇水）' },
      { w: 'helps Mum wash the dishes', zh: '帮妈妈洗碗（help sb. do sth. 帮某人做某事）' },
      { w: 'Good job!', zh: '干得好！' },
      { w: 'rides his bike', zh: '骑自行车' }
    ],
    qs: [
      { kind: 'judge', q: 'Tom gets up at seven.', ans: true },
      { kind: 'judge', q: 'Tom goes to school today.', ans: false },
      { kind: 'cloze', q: 'He ____ his dog Lucky.', opts: ['feeds', 'sweeps', 'cooks'], ans: 0 },
      { kind: 'cloze', q: 'He rides his bike to the ____.', opts: ['park', 'library', 'supermarket'], ans: 0 }
    ]
  },
  {
    id: 'r02', title: 'Sports Day', emoji: '⚽', level: '四上同步',
    text: 'Today is Sports Day at school. Mike can jump very high. Lily runs fast, but she doesn\'t want to lose. "Try your best!" says the teacher. At last, Lily is the star player. Everyone is happy for her.',
    gloss: 'At last 最后',
    zh: '今天是学校的运动会。迈克能跳得很高。莉莉跑得很快，但她不想输。"尽力去拼！"老师说。最后，莉莉成了明星选手。大家都为她高兴。',
    notes: [
      { w: 'jump very high', zh: '跳得很高' },
      { w: 'lose', zh: '输；失败（赢是 win）' },
      { w: 'Try your best!', zh: '尽你最大的努力！' },
      { w: 'At last', zh: '最后；终于' },
      { w: 'star player', zh: '明星选手' }
    ],
    qs: [
      { kind: 'judge', q: 'Mike can jump very high.', ans: true },
      { kind: 'judge', q: 'Lily wants to lose the game.', ans: false },
      { kind: 'cloze', q: '"____ your best!" says the teacher.', opts: ['Try', 'Keep', 'Give'], ans: 0 },
      { kind: 'cloze', q: 'Lily is the star ____. ', opts: ['player', 'teacher', 'doctor'], ans: 0 }
    ]
  },
  {
    id: 'r03', title: 'The Weather Diary', emoji: '⛅', level: '四上同步',
    text: 'Amy keeps a weather diary. On Monday it is sunny. On Tuesday it is rainy, so she stays at home. On Wednesday the wind blows hard. She flies a kite with Dad on Thursday, because it is cool and cloudy that day.',
    gloss: 'stays 待在 · blows 吹',
    zh: '艾米记天气日记。星期一是晴天。星期二下雨，所以她待在家里。星期三风刮得很大。星期四她和爸爸去放风筝，因为那天凉爽又多云。',
    notes: [
      { w: 'keeps a diary', zh: '记日记' },
      { w: 'rainy', zh: '下雨的（rain + y）' },
      { w: 'stays at home', zh: '待在家里' },
      { w: 'the wind blows hard', zh: '风刮得很大' },
      { w: 'flies a kite', zh: '放风筝' }
    ],
    qs: [
      { kind: 'judge', q: 'It is sunny on Monday.', ans: true },
      { kind: 'judge', q: 'Amy flies a kite on Wednesday.', ans: false },
      { kind: 'cloze', q: 'On Tuesday it is ____, so she stays at home.', opts: ['rainy', 'sunny', 'snowy'], ans: 0 },
      { kind: 'cloze', q: 'She flies a kite because it is cool and ____. ', opts: ['cloudy', 'stormy', 'hot'], ans: 0 }
    ]
  },
  {
    id: 'r04', title: 'Four Seasons', emoji: '🍂', level: '四上同步',
    text: 'There are four seasons in a year. In spring, flowers come out and birds fly back. In summer, I can swim in the sea. Autumn is cool, and the leaves fall. In winter, it often snows. My favourite season is summer, because I can eat ice cream every day!',
    gloss: 'come out 开放 · leaves 叶子',
    zh: '一年有四个季节。春天，花儿开放，鸟儿飞回来。夏天，我可以在海里游泳。秋天很凉爽，树叶飘落。冬天经常下雪。我最喜欢的季节是夏天，因为我每天都能吃冰淇淋！',
    notes: [
      { w: 'seasons', zh: '季节' },
      { w: 'come out', zh: '（花儿）开放' },
      { w: 'leaves', zh: '叶子（leaf 的复数）' },
      { w: 'fall', zh: '落下（美式"秋天"也叫 fall）' },
      { w: 'favourite', zh: '最喜欢的' }
    ],
    qs: [
      { kind: 'judge', q: 'The writer can swim in summer.', ans: true },
      { kind: 'judge', q: 'Winter is the writer\'s favourite season.', ans: false },
      { kind: 'cloze', q: 'In autumn the ____ fall.', opts: ['leaves', 'stars', 'raindrops'], ans: 0 },
      { kind: 'cloze', q: 'My favourite season is ____. ', opts: ['summer', 'winter', 'autumn'], ans: 0 }
    ]
  },
  {
    id: 'r05', title: 'A Trip to the City', emoji: '🚌', level: '四上同步',
    text: 'Tomorrow my family will go to the city. We go there by train, because the train is fast. First, we visit the museum. Then we have a picnic in the park near the river. I can\'t wait. It will be a great trip!',
    gloss: 'will 将要 · can\'t wait 等不及',
    zh: '明天我们全家要去城里。我们坐火车去，因为火车很快。首先，我们参观博物馆。然后我们在河边公园野餐。我等不及了。这将是一次很棒的旅行！',
    notes: [
      { w: 'by train', zh: '坐火车（by + 交通工具）' },
      { w: 'First ... Then ...', zh: '首先……然后……' },
      { w: 'visit the museum', zh: '参观博物馆' },
      { w: 'have a picnic', zh: '野餐' },
      { w: 'can\'t wait', zh: '等不及了' }
    ],
    qs: [
      { kind: 'judge', q: 'They go to the city by bus.', ans: false },
      { kind: 'judge', q: 'They visit the museum first.', ans: true },
      { kind: 'cloze', q: 'We go there by ____, because it is fast.', opts: ['train', 'plane', 'ship'], ans: 0 },
      { kind: 'cloze', q: 'Then we have a ____ in the park. ', opts: ['picnic', 'party', 'lesson'], ans: 0 }
    ]
  },
  {
    id: 'r06', title: 'Finding the Library', emoji: '🗺️', level: '四上同步',
    text: 'A woman asks Tom the way. "Go straight on, then turn left at the supermarket. The library is next to the cinema," says Tom. "Thank you very much!" The woman is happy. Tom likes to help people. He is a helpful boy.',
    gloss: 'asks the way 问路 · next to 紧挨着',
    zh: '一位女士向汤姆问路。"直走，然后在超市左转。图书馆紧挨着电影院，"汤姆说。"非常感谢！"这位女士很开心。汤姆喜欢帮助别人。他是个乐于助人的男孩。',
    notes: [
      { w: 'asks the way', zh: '问路' },
      { w: 'Go straight on', zh: '直走' },
      { w: 'turn left', zh: '左转（右转是 turn right）' },
      { w: 'next to', zh: '紧挨着' },
      { w: 'helpful', zh: '乐于助人的（help + ful）' }
    ],
    qs: [
      { kind: 'judge', q: 'The woman asks Tom the way.', ans: true },
      { kind: 'judge', q: 'Tom says to turn right at the supermarket.', ans: false },
      { kind: 'cloze', q: 'Go straight on, then turn ____ at the supermarket.', opts: ['left', 'right', 'back'], ans: 0 },
      { kind: 'cloze', q: 'The library is next to the ____. ', opts: ['cinema', 'hospital', 'museum'], ans: 0 }
    ]
  },
  {
    id: 'r07', title: 'My Pet Hamster', emoji: '🐹', level: '五年级',
    text: 'I have a small pet hamster. His name is Coco. He is brown and white. Coco likes to run in his wheel at night. Every day I feed him nuts and vegetables. He carries food in his cheeks! Hamsters are clean and quiet, so they are good pets for children.',
    gloss: 'hamster 仓鼠 · cheeks 脸颊 · nuts 坚果',
    zh: '我有一只小仓鼠宠物。它的名字叫可可。它是棕色和白色的。可可喜欢晚上在滚轮里跑步。我每天喂它坚果和蔬菜。它把食物藏在脸颊里！仓鼠干净又安静，所以它们是适合孩子的好宠物。',
    notes: [
      { w: 'hamster', zh: '仓鼠' },
      { w: 'wheel', zh: '轮子；滚轮' },
      { w: 'feed him nuts', zh: '喂它坚果' },
      { w: 'cheeks', zh: '脸颊' },
      { w: 'quiet', zh: '安静的' }
    ],
    qs: [
      { kind: 'judge', q: 'Coco is brown and white.', ans: true },
      { kind: 'judge', q: 'Coco runs in his wheel in the morning.', ans: false },
      { kind: 'cloze', q: 'I feed him ____ and vegetables.', opts: ['nuts', 'bread', 'fish'], ans: 0 },
      { kind: 'cloze', q: 'Hamsters are ____ and quiet. ', opts: ['clean', 'dangerous', 'noisy'], ans: 0 }
    ]
  },
  {
    id: 'r08', title: 'A Birthday Party', emoji: '🎂', level: '五年级',
    text: 'Last Saturday was Kate\'s birthday. She had a party in her garden. Mum made a big cake with ten candles. We sang songs and danced. Kate\'s uncle gave her a camera. There were balloons everywhere. It was a delicious cake and a wonderful party!',
    gloss: 'made 做（make 过去式） · gave 给（give 过去式）',
    zh: '上周六是凯特的生日。她在花园里办了一场派对。妈妈做了一个插着十根蜡烛的大蛋糕。我们唱歌跳舞。凯特的叔叔送给她一台相机。到处都是气球。蛋糕很好吃，派对很棒！',
    notes: [
      { w: 'Last Saturday', zh: '上周六（last + 时间 = 刚过去的……）' },
      { w: 'made', zh: '做；制作（make 的过去式）' },
      { w: 'candles', zh: '蜡烛' },
      { w: 'gave', zh: '给；送（give 的过去式）' },
      { w: 'balloons', zh: '气球' }
    ],
    qs: [
      { kind: 'judge', q: 'Kate\'s party was in the garden.', ans: true },
      { kind: 'judge', q: 'There were five candles on the cake.', ans: false },
      { kind: 'cloze', q: 'Mum made a big ____ with ten candles.', opts: ['cake', 'dish', 'sandwich'], ans: 0 },
      { kind: 'cloze', q: 'Kate\'s uncle gave her a ____. ', opts: ['camera', 'balloon', 'kite'], ans: 0 }
    ]
  },
  {
    id: 'r09', title: 'The Magic Magnet', emoji: '🧲', level: '五年级 · 科学',
    text: 'In science class, we did an experiment with a magnet. The magnet can pick up pins and paper clips. But it cannot pick up plastic or wood. Our teacher says magnets have two poles. The same poles push away, and different poles pull together. Science is so interesting!',
    gloss: 'magnet 磁铁 · poles 磁极 · push away 排斥 · pull 吸引',
    zh: '在科学课上，我们用磁铁做了一个实验。磁铁能吸起大头针和回形针。但它吸不起塑料和木头。老师说磁铁有两个磁极。相同的磁极互相排斥，不同的磁极互相吸引。科学真有趣！',
    notes: [
      { w: 'experiment', zh: '实验' },
      { w: 'magnet', zh: '磁铁' },
      { w: 'pick up', zh: '捡起；（磁铁）吸起' },
      { w: 'poles', zh: '磁极；极' },
      { w: 'push away / pull together', zh: '排斥 / 吸到一起' }
    ],
    qs: [
      { kind: 'judge', q: 'A magnet can pick up wood.', ans: false },
      { kind: 'judge', q: 'The same poles push away.', ans: true },
      { kind: 'cloze', q: 'The magnet can pick up pins and paper ____. ', opts: ['clips', 'cakes', 'books'], ans: 0 },
      { kind: 'cloze', q: 'Magnets have two ____. ', opts: ['poles', 'lights', 'doors'], ans: 0 }
    ]
  },
  {
    id: 'r10', title: 'Save Our Earth', emoji: '🌍', level: '六年级',
    text: 'The Earth is our home, but it is getting sick. Cars make the air dirty. Plastic is bad for the sea and the fish. We should walk or ride bikes more. We should recycle paper and bottles. Everyone can do something small. Together we can protect our beautiful Earth.',
    gloss: 'sick 生病的 · recycle 回收 · protect 保护',
    zh: '地球是我们的家园，但它正在生病。汽车让空气变脏。塑料对海洋和鱼类有害。我们应该多走路、多骑自行车。我们应该回收纸张和瓶子。每个人都能做点小事。齐心协力，我们就能保护美丽的地球。',
    notes: [
      { w: 'getting sick', zh: '正在生病（get + 形容词 = 变得……）' },
      { w: 'make the air dirty', zh: '让空气变脏' },
      { w: 'be bad for', zh: '对……有害' },
      { w: 'recycle', zh: '回收利用' },
      { w: 'protect', zh: '保护' }
    ],
    qs: [
      { kind: 'judge', q: 'Plastic is good for the fish in the sea.', ans: false },
      { kind: 'judge', q: 'We should walk or ride bikes more.', ans: true },
      { kind: 'cloze', q: 'Cars make the air ____. ', opts: ['dirty', 'clean', 'cool'], ans: 0 },
      { kind: 'cloze', q: 'We should ____ paper and bottles. ', opts: ['recycle', 'eat', 'throw'], ans: 0 }
    ]
  },
  {
    id: 'r11', title: 'A Trip to Space', emoji: '🚀', level: '六年级',
    text: 'Ming dreams of flying to space. In space, there is no gravity, so people float like birds! Astronauts eat special food and sleep in sleeping bags. They do experiments every day. Ming wants to be an astronaut and discover new planets. "Study hard," says Dad, "and your dream will come true."',
    gloss: 'gravity 重力 · float 漂浮 · astronaut 宇航员 · come true 实现',
    zh: '小明梦想着飞上太空。太空里没有重力，人能像小鸟一样漂浮！宇航员吃特制食品，睡在睡袋里。他们每天做实验。小明想成为宇航员，去发现新的行星。"好好学习，"爸爸说，"你的梦想就会实现。"',
    notes: [
      { w: 'dreams of', zh: '梦想着（dream of doing）' },
      { w: 'gravity', zh: '重力' },
      { w: 'float', zh: '漂浮' },
      { w: 'astronaut', zh: '宇航员' },
      { w: 'come true', zh: '（梦想）实现' }
    ],
    qs: [
      { kind: 'judge', q: 'People float in space because there is no gravity.', ans: true },
      { kind: 'judge', q: 'Astronauts sleep in soft beds.', ans: false },
      { kind: 'cloze', q: 'In space there is no ____. ', opts: ['gravity', 'grass', 'gold'], ans: 0 },
      { kind: 'cloze', q: 'Ming wants to discover new ____. ', opts: ['planets', 'animals', 'shops'], ans: 0 }
    ]
  },
  {
    id: 'r12', title: 'Grandma\'s Dumplings', emoji: '🥟', level: '五年级',
    text: 'On cold winter days, my grandma makes dumplings. She mixes meat and vegetables, then wraps them in thin skins. I help her, but my dumplings look funny! We cook them in hot water. The dumplings taste delicious. In China, people eat dumplings at the Spring Festival for good luck.',
    gloss: 'wraps 包 · skins 皮 · the Spring Festival 春节',
    zh: '寒冷的冬天，奶奶会包饺子。她把肉和蔬菜拌好，再用薄皮包起来。我帮忙包，但我包的饺子看起来很滑稽！我们把饺子放进热水里煮。饺子尝起来很好吃。在中国，人们春节吃饺子图个好彩头。',
    notes: [
      { w: 'makes dumplings', zh: '包饺子' },
      { w: 'mixes', zh: '搅拌；混合' },
      { w: 'wraps', zh: '包；裹' },
      { w: 'taste delicious', zh: '尝起来很美味（taste + 形容词）' },
      { w: 'for good luck', zh: '图个好彩头' }
    ],
    qs: [
      { kind: 'judge', q: 'Grandma makes dumplings with meat and vegetables.', ans: true },
      { kind: 'judge', q: 'The writer\'s dumplings look better than grandma\'s.', ans: false },
      { kind: 'cloze', q: 'We cook them in hot ____. ', opts: ['water', 'oil', 'milk'], ans: 0 },
      { kind: 'cloze', q: 'People eat dumplings at the ____ Festival. ', opts: ['Spring', 'Autumn', 'Mid-Autumn'], ans: 0 }
    ]
  },
  {
    id: 'r13', title: 'The Rainy Weekend', emoji: '🌧️', level: '五年级',
    text: 'It is raining hard, so we stay at home. Dad reads a book about famous people. Mum cleans the kitchen. I draw a picture of my family and listen to music. Later, the rain stops. A rainbow comes out! We put on our coats and go outside to play.',
    gloss: 'raining hard 雨下得很大 · famous 著名的',
    zh: '雨下得很大，所以我们待在家里。爸爸读一本关于名人的书。妈妈打扫厨房。我画了一张全家福，还听着音乐。后来，雨停了。一道彩虹出来了！我们穿上外套，到外面去玩。',
    notes: [
      { w: 'raining hard', zh: '雨下得很大（hard 在这里是"猛烈地"）' },
      { w: 'famous', zh: '著名的' },
      { w: 'Later', zh: '后来' },
      { w: 'comes out', zh: '出来；出现' },
      { w: 'put on', zh: '穿上（衣服）' }
    ],
    qs: [
      { kind: 'judge', q: 'The family stays at home because it rains.', ans: true },
      { kind: 'judge', q: 'Dad cleans the kitchen.', ans: false },
      { kind: 'cloze', q: 'I draw a picture of my ____ and listen to music.', opts: ['family', 'dog', 'school'], ans: 0 },
      { kind: 'cloze', q: 'A ____ comes out after the rain. ', opts: ['rainbow', 'storm', 'moon'], ans: 0 }
    ]
  },
  {
    id: 'r14', title: 'The School Concert', emoji: '🎻', level: '六年级',
    text: 'Our school had a concert last Friday. Lisa played the violin. Her music was beautiful. Tom sang an English song, but he was nervous. "Don\'t be afraid to fail," said Miss Wang. Tom sang loudly at last, and everyone clapped. It was a wonderful evening.',
    gloss: 'violin 小提琴 · nervous 紧张的 · clapped 鼓掌',
    zh: '上周五，我们学校办了一场音乐会。丽莎拉小提琴。她的音乐很动听。汤姆唱了一首英文歌，但他很紧张。"别怕失败，"王老师说。汤姆最后放声唱了出来，大家都鼓掌。那是一个很棒的夜晚。',
    notes: [
      { w: 'played the violin', zh: '拉小提琴（play + the + 乐器）' },
      { w: 'nervous', zh: '紧张的' },
      { w: 'Don\'t be afraid to fail', zh: '别怕失败' },
      { w: 'at last', zh: '最后；终于' },
      { w: 'clapped', zh: '鼓掌（clap 的过去式）' }
    ],
    qs: [
      { kind: 'judge', q: 'Lisa played the violin.', ans: true },
      { kind: 'judge', q: 'Tom sang a Chinese song.', ans: false },
      { kind: 'cloze', q: 'Lisa played the ____. ', opts: ['violin', 'piano', 'drum'], ans: 0 },
      { kind: 'cloze', q: 'Everyone ____ at last. ', opts: ['clapped', 'slept', 'left'], ans: 0 }
    ]
  },
{
    id: 'r15', title: 'My School Day', emoji: '🏫', level: '四上同步',
    text: 'I get up at six thirty every day. I have Chinese, English and maths in the morning. After lunch, I have music and PE. I like PE best, because I can play basketball. School is over at four and I walk home with my friends.',
    gloss: 'PE 体育课 · is over 放学',
    zh: '我每天六点半起床。上午我有语文、英语和数学课。午饭后，我有音乐课和体育课。我最喜欢体育课，因为我可以打篮球。四点放学，我和朋友们一起走回家。',
    notes: [
      { w: 'get up', zh: '起床' },
      { w: 'in the morning', zh: '在上午' },
      { w: 'After lunch', zh: '午饭后' },
      { w: 'like PE best', zh: '最喜欢体育课（like ... best 最喜欢……）' },
      { w: 'is over', zh: '结束；放学' }
    ],
    qs: [
      { kind: 'judge', q: 'I have Chinese, English and maths in the morning.', ans: true },
      { kind: 'judge', q: 'School is over at seven.', ans: false },
      { kind: 'cloze', q: 'I ____ up at six thirty every day.', opts: ['get', 'go', 'stand'], ans: 0 },
      { kind: 'cloze', q: 'I like ____ best.', opts: ['PE', 'art', 'music'], ans: 0 }
    ]
  },
  {
    id: 'r16', title: 'A Visit to the Farm', emoji: '🐄', level: '四上同步',
    text: 'Today our class visits a farm near the hill. The farm is big and green. We see many cows, sheep and ducks. Uncle Li shows us how to milk a cow. We feed the little hens with corn. The farmer works hard, and we thank him.',
    gloss: 'milk 挤奶 · hens 母鸡',
    zh: '今天我们班去参观了山附近的一个农场。农场又大又绿。我们看到许多奶牛、绵羊和鸭子。李叔叔教我们怎样给奶牛挤奶。我们用玉米喂小母鸡。农民辛勤劳作，我们感谢他。',
    notes: [
      { w: 'visits a farm', zh: '参观农场' },
      { w: 'milk a cow', zh: '给奶牛挤奶（milk 也能作动词）' },
      { w: 'hens', zh: '母鸡（hen 的复数）' },
      { w: 'feed ... with corn', zh: '用玉米喂……' },
      { w: 'works hard', zh: '辛勤劳作' }
    ],
    qs: [
      { kind: 'judge', q: 'We see many cows, sheep and ducks.', ans: true },
      { kind: 'judge', q: 'The farm is small.', ans: false },
      { kind: 'cloze', q: 'Uncle Li shows us how to ____ a cow.', opts: ['milk', 'ride', 'wash'], ans: 0 },
      { kind: 'cloze', q: 'We feed the little ____ with corn.', opts: ['hens', 'pigs', 'horses'], ans: 0 }
    ]
  },
  {
    id: 'r17', title: 'Shopping with Mum', emoji: '🛒', level: '四上同步',
    text: 'On Saturday, Mum and I go to the supermarket. We need some fruit, bread and milk. Mum buys two kilos of apples. I help her carry the heavy bag. At home, we make a big fruit salad together. The salad tastes really good!',
    gloss: 'kilos 公斤 · carry 拎；提',
    zh: '星期六，我和妈妈去超市。我们需要一些水果、面包和牛奶。妈妈买了两公斤苹果。我帮她拎那个重袋子。回到家，我们一起做了一个大大的水果沙拉。沙拉尝起来真好吃！',
    notes: [
      { w: 'go to the supermarket', zh: '去超市' },
      { w: 'two kilos of apples', zh: '两公斤苹果（kilo 公斤）' },
      { w: 'carry the heavy bag', zh: '拎重袋子（heavy 重的）' },
      { w: 'make a fruit salad', zh: '做水果沙拉' },
      { w: 'tastes good', zh: '尝起来很好（taste 尝起来）' }
    ],
    qs: [
      { kind: 'judge', q: 'Mum buys two kilos of apples.', ans: true },
      { kind: 'judge', q: 'They go to the supermarket on Sunday.', ans: false },
      { kind: 'cloze', q: 'Mum buys two ____ of apples.', opts: ['kilos', 'bags', 'boxes'], ans: 0 },
      { kind: 'cloze', q: 'At home, we make a big fruit ____.', opts: ['salad', 'cake', 'soup'], ans: 0 }
    ]
  },
  {
    id: 'r18', title: 'The Mid-Autumn Festival', emoji: '🥮', level: '四上同步',
    text: 'The Mid-Autumn Festival is in autumn. It is usually in September or October. On that night, the moon is round and bright. Families get together and eat mooncakes. We also watch the moon and carry colourful lanterns. I love this festival, because I can see my grandparents.',
    gloss: 'mooncakes 月饼 · get together 团聚',
    zh: '中秋节在秋天。它通常在九月或十月。那天晚上，月亮又圆又亮。家人们聚在一起吃月饼。我们还会赏月、提五彩缤纷的灯笼。我喜欢这个节日，因为我能见到爷爷奶奶。',
    notes: [
      { w: 'the Mid-Autumn Festival', zh: '中秋节' },
      { w: 'get together', zh: '聚在一起；团聚' },
      { w: 'round and bright', zh: '又圆又亮' },
      { w: 'mooncakes', zh: '月饼（moon 月亮 + cake 糕）' },
      { w: 'carry lanterns', zh: '提灯笼（lantern 灯笼）' }
    ],
    qs: [
      { kind: 'judge', q: 'Families get together and eat mooncakes.', ans: true },
      { kind: 'judge', q: 'The Mid-Autumn Festival is in spring.', ans: false },
      { kind: 'cloze', q: 'On that night, the moon is ____ and bright.', opts: ['round', 'long', 'wide'], ans: 0 },
      { kind: 'cloze', q: 'It is usually in ____ or October.', opts: ['September', 'January', 'May'], ans: 0 }
    ]
  },
  {
    id: 'r19', title: 'Learning to Swim', emoji: '🏊', level: '四上同步',
    text: 'I am afraid of water, so I never swim. This summer, Dad teaches me to swim in the pool. At first, I am scared and hold the side tight. Dad says, "Be brave! I am right here." Now I can swim ten metres. I am proud of myself.',
    gloss: 'be afraid of 害怕 · metres 米',
    zh: '我害怕水，所以从来不游泳。今年夏天，爸爸在游泳池里教我游泳。一开始，我很害怕，紧紧抓着池边。爸爸说："勇敢点！我就在这儿。"现在我能游十米了。我为自己感到骄傲。',
    notes: [
      { w: 'be afraid of water', zh: '害怕水（be afraid of 害怕……）' },
      { w: 'teaches me to swim', zh: '教我游泳（teach sb. to do sth.）' },
      { w: 'At first', zh: '一开始' },
      { w: 'hold the side', zh: '抓着池边（side 边）' },
      { w: 'be proud of myself', zh: '为自己感到骄傲' }
    ],
    qs: [
      { kind: 'judge', q: 'Dad teaches me to swim in the pool.', ans: true },
      { kind: 'judge', q: 'Now I can swim one hundred metres.', ans: false },
      { kind: 'cloze', q: 'I am afraid of ____, so I never swim.', opts: ['water', 'dogs', 'the dark'], ans: 0 },
      { kind: 'cloze', q: 'Now I can swim ten ____.', opts: ['metres', 'minutes', 'hours'], ans: 0 }
    ]
  },
  {
    id: 'r20', title: 'A Cold Day', emoji: '🤒', level: '四上同步',
    text: 'Lily has a bad cold today. Her head hurts and her nose runs all day. Mum takes her to see the doctor. The doctor checks her and says, "Take this medicine and rest well." She stays in bed for two days. Now she is much better and can go back to school.',
    gloss: 'medicine 药 · rest well 好好休息',
    zh: '莉莉今天得了重感冒。她头疼，一整天流鼻涕。妈妈带她去看医生。医生给她做了检查，说："吃这个药，好好休息。"她卧床两天。现在她好多了，可以回学校了。',
    notes: [
      { w: 'have a bad cold', zh: '得了重感冒' },
      { w: 'head hurts', zh: '头疼（hurt 疼痛）' },
      { w: 'see the doctor', zh: '看医生' },
      { w: 'take this medicine', zh: '吃这个药（medicine 药）' },
      { w: 'rest well', zh: '好好休息' }
    ],
    qs: [
      { kind: 'judge', q: 'Mum takes her to see the doctor.', ans: true },
      { kind: 'judge', q: 'Lily feels well today.', ans: false },
      { kind: 'cloze', q: 'Her head ____ and her nose runs all day.', opts: ['hurts', 'helps', 'hopes'], ans: 0 },
      { kind: 'cloze', q: '"____ this medicine and rest well."', opts: ['Take', 'Make', 'Keep'], ans: 0 }
    ]
  },
  {
    id: 'r21', title: 'Our New Classmate', emoji: '🧒', level: '四上同步',
    text: 'We have a new classmate today. Her name is Anna and she comes from Canada. At break, she sits alone and looks shy. I go over and say hello with a big smile. We show her our classroom and play games together. Now Anna has many friends and loves our school.',
    gloss: 'classmate 同班同学 · shy 害羞的',
    zh: '今天我们班来了一位新同学。她叫安娜，来自加拿大。课间休息时，她独自坐着，看起来很害羞。我走过去，笑着跟她打招呼。我们带她参观教室，一起玩游戏。现在安娜有很多朋友，她爱我们的学校。',
    notes: [
      { w: 'classmate', zh: '同班同学（class 班级 + mate 同伴）' },
      { w: 'comes from Canada', zh: '来自加拿大' },
      { w: 'sits alone', zh: '独自坐着（alone 独自）' },
      { w: 'say hello', zh: '打招呼' },
      { w: 'show her our classroom', zh: '带她参观教室（show sb. sth. 给某人看……）' }
    ],
    qs: [
      { kind: 'judge', q: 'Anna comes from Canada.', ans: true },
      { kind: 'judge', q: 'Anna sits with many friends at break.', ans: false },
      { kind: 'cloze', q: 'At break, she sits alone and looks ____.', opts: ['shy', 'happy', 'angry'], ans: 0 },
      { kind: 'cloze', q: 'Now Anna has many ____ and loves our school.', opts: ['friends', 'books', 'pets'], ans: 0 }
    ]
  },
  {
    id: 'r22', title: 'At the Zoo', emoji: '🐘', level: '四上同步',
    text: 'Our class goes to the zoo on Friday. The elephants are big and strong. They can drink water with their long noses. The monkeys jump up and down and make us laugh. The pandas are slow but very cute. We must not feed the animals in the zoo.',
    gloss: 'elephants 大象 · feed 投喂',
    zh: '星期五我们班去动物园。大象又大又壮。它们能用长鼻子喝水。猴子跳上跳下，逗得我们哈哈大笑。熊猫动作慢但非常可爱。在动物园里我们不能投喂动物。',
    notes: [
      { w: 'at the zoo', zh: '在动物园' },
      { w: 'long noses', zh: '长鼻子（nose 鼻子）' },
      { w: 'jump up and down', zh: '跳上跳下' },
      { w: 'make us laugh', zh: '逗我们笑（make sb. do sth.）' },
      { w: 'feed the animals', zh: '投喂动物（feed 喂养；喂食）' }
    ],
    qs: [
      { kind: 'judge', q: 'They can drink water with their long noses.', ans: true },
      { kind: 'judge', q: 'We can feed the animals in the zoo.', ans: false },
      { kind: 'cloze', q: 'The monkeys jump up and down and make us ____.', opts: ['laugh', 'cry', 'sleep'], ans: 0 },
      { kind: 'cloze', q: 'The pandas are slow but very ____.', opts: ['cute', 'ugly', 'scary'], ans: 0 }
    ]
  },
  {
    id: 'r23', title: 'The Lost Cat', emoji: '🐱', level: '四上同步',
    text: 'Mia cannot find her cat Mimi anywhere. She looks under the bed and behind the sofa. Then she hears a soft "meow" from the garden. Mimi is up in the tree and cannot get down. Dad brings a ladder and helps her down. Mia hugs Mimi and says, "Never run away again!"',
    gloss: 'anywhere 任何地方 · ladder 梯子',
    zh: '米娅到处找不到她的猫咪米米。她看看床底下，又看看沙发后面。这时她听到花园里传来一声轻轻的"喵"。米米在树上，下不来了。爸爸拿来一把梯子，帮她下来。米娅抱住米米说："再也不许跑掉了！"',
    notes: [
      { w: 'cannot find ... anywhere', zh: '到处找不到……（anywhere 任何地方）' },
      { w: 'under the bed', zh: '在床底下（under 在……下面）' },
      { w: 'behind the sofa', zh: '在沙发后面（behind 在……后面）' },
      { w: 'get down', zh: '下来' },
      { w: 'run away', zh: '跑掉；逃跑' }
    ],
    qs: [
      { kind: 'judge', q: 'Mimi is up in the tree.', ans: true },
      { kind: 'judge', q: 'Mia finds Mimi under the bed.', ans: false },
      { kind: 'cloze', q: 'She looks ____ the bed and behind the sofa.', opts: ['under', 'on', 'near'], ans: 0 },
      { kind: 'cloze', q: 'Dad brings a ____ and helps her down.', opts: ['ladder', 'box', 'basket'], ans: 0 }
    ]
  },
  {
    id: 'r24', title: 'My Robot Helper', emoji: '🤖', level: '四上同步',
    text: 'One day, my grandpa gives me a robot helper. Its name is Dot and it looks like a small dog. Dot can clean the floor and water the flowers. It can also tell me stories in English. Dot is smart and never gets tired. I think robots will help us a lot in the future.',
    gloss: 'robot helper 机器人助手 · gets tired 觉得累',
    zh: '一天，爷爷给了我一个机器人助手。它叫点点，看起来像一只小狗。点点能扫地、浇花。它还能用英语给我讲故事。点点很聪明，而且从不觉得累。我认为机器人将来会帮我们很多忙。',
    notes: [
      { w: 'robot helper', zh: '机器人助手（robot 机器人）' },
      { w: 'looks like a small dog', zh: '看起来像一只小狗（look like 看起来像）' },
      { w: 'tell me stories', zh: '给我讲故事（tell a story 讲故事）' },
      { w: 'gets tired', zh: '觉得累（tired 疲倦的）' },
      { w: 'in the future', zh: '在将来' }
    ],
    qs: [
      { kind: 'judge', q: 'Dot can clean the floor and water the flowers.', ans: true },
      { kind: 'judge', q: 'Dot looks like a small cat.', ans: false },
      { kind: 'cloze', q: 'Dot can clean the ____ and water the flowers.', opts: ['floor', 'window', 'car'], ans: 0 },
      { kind: 'cloze', q: 'It can also tell me ____ in English.', opts: ['stories', 'news', 'secrets'], ans: 0 }
    ]
  },
  /* ===== v40 扩容：短文 24 → 36 篇（r25~r36，主题贴近课本与生活） ===== */
  {
    id: 'r25', title: 'The Lost Umbrella', emoji: '☂️', level: '四上同步',
    text: 'It is raining after school. Amy cannot find her umbrella. She looks in the classroom, but it is not there. Then Ben comes to her. "Is this your umbrella? I found it near the gate," he says. "Yes! Thank you so much!" says Amy. Good friends always help each other.',
    gloss: 'umbrella 雨伞 · found 找到（find 的过去式）',
    zh: '放学后下起了雨。艾米找不到她的雨伞了。她看了看教室里，伞不在那儿。这时本走过来。"这是你的伞吗？我在校门口附近捡到的，"他说。"是的！太谢谢你了！"艾米说。好朋友总是互相帮助。',
    notes: [
      { w: 'umbrella', zh: '雨伞' },
      { w: 'looks in the classroom', zh: '在教室里找找看' },
      { w: 'found it near the gate', zh: '在校门口附近捡到它（find-found 找到）' },
      { w: 'Thank you so much!', zh: '太谢谢你了！' },
      { w: 'help each other', zh: '互相帮助' }
    ],
    qs: [
      { kind: 'judge', q: 'It is raining after school.', ans: true },
      { kind: 'judge', q: 'Ben found the umbrella in the library.', ans: false },
      { kind: 'cloze', q: 'Amy cannot find her ____.', opts: ['umbrella', 'schoolbag', 'bottle'], ans: 0 },
      { kind: 'cloze', q: 'Ben found it near the ____.', opts: ['gate', 'river', 'park'], ans: 0 }
    ]
  },
  {
    id: 'r26', title: 'Making Fruit Salad', emoji: '🍓', level: '四上同步',
    text: 'Today Mum teaches Lily to make fruit salad. First, they wash apples, bananas and strawberries. Next, Lily cuts the fruit into small pieces. Then Mum puts in some yogurt. Lily mixes everything together. The salad looks nice and smells sweet. "Let\'s make it for Dad tonight!" says Lily.',
    gloss: 'salad 沙拉 · yogurt 酸奶 · mixes 搅拌',
    zh: '今天妈妈教莉莉做水果沙拉。首先，她们洗苹果、香蕉和草莓。接着，莉莉把水果切成小块。然后妈妈倒进一些酸奶。莉莉把它们拌在一起。沙拉看起来很漂亮，闻起来很香甜。"今晚我们做给爸爸吃吧！"莉莉说。',
    notes: [
      { w: 'make fruit salad', zh: '做水果沙拉' },
      { w: 'cuts...into small pieces', zh: '切成小块' },
      { w: 'puts in some yogurt', zh: '加进一些酸奶' },
      { w: 'mixes everything together', zh: '把它们拌在一起' },
      { w: 'smells sweet', zh: '闻起来很香甜（smell 闻起来）' }
    ],
    qs: [
      { kind: 'judge', q: 'Mum teaches Lily to make fruit salad.', ans: true },
      { kind: 'judge', q: 'Lily cuts the fruit into big pieces.', ans: false },
      { kind: 'cloze', q: 'Mum puts in some ____.', opts: ['yogurt', 'rice', 'eggs'], ans: 0 },
      { kind: 'cloze', q: 'The salad looks nice and smells ____.', opts: ['sweet', 'cold', 'hard'], ans: 0 }
    ]
  },
  {
    id: 'r27', title: 'A Windy Day', emoji: '🪁', level: '四上同步',
    text: 'It is a windy day. Tom and his sister go to the hill to fly a kite. The kite flies high in the sky, like a little bird. Suddenly, the wind stops. The kite falls into a tall tree. Tom is sad. Then a strong wind comes again, and the kite jumps out of the tree. What a lucky day!',
    gloss: 'windy 有风的 · suddenly 突然 · lucky 幸运的',
    zh: '这是个大风天。汤姆和妹妹去山坡上放风筝。风筝飞得高高的，像一只小鸟。突然，风停了。风筝掉进了一棵大树里。汤姆很伤心。这时又刮来一阵大风，风筝从树上"跳"了出来。多么幸运的一天！',
    notes: [
      { w: 'fly a kite', zh: '放风筝' },
      { w: 'flies high in the sky', zh: '在天上飞得很高（fly 飞）' },
      { w: 'falls into a tall tree', zh: '掉进一棵大树里' },
      { w: 'jumps out of the tree', zh: '从树上跳出来' },
      { w: 'What a lucky day!', zh: '多么幸运的一天！' }
    ],
    qs: [
      { kind: 'judge', q: 'Tom flies a kite with his sister.', ans: true },
      { kind: 'judge', q: 'The kite falls into the river.', ans: false },
      { kind: 'cloze', q: 'The kite flies high in the ____.', opts: ['sky', 'sea', 'box'], ans: 0 },
      { kind: 'cloze', q: 'A strong wind comes again and the kite ____ out of the tree.', opts: ['jumps', 'walks', 'sleeps'], ans: 0 }
    ]
  },
  {
    id: 'r28', title: 'Helping Grandpa', emoji: '🧑‍🌾', level: '四上同步',
    text: 'On Sunday, Kate visits her grandpa in the countryside. Grandpa is busy in the vegetable garden. Kate helps him pick tomatoes and carry water. The sun is hot, and Kate\'s face is red. Grandpa gives her a big sweet watermelon. "Thank you, my little helper!" he says. Kate feels very happy.',
    gloss: 'countryside 乡下 · pick 摘 · helper 帮手',
    zh: '星期天，凯特去乡下看望爷爷。爷爷正在菜园里忙碌。凯特帮他摘西红柿、提水。太阳很晒，凯特的脸都红了。爷爷给了她一大块甜甜的西瓜。"谢谢我的小帮手！"他说。凯特感到非常开心。',
    notes: [
      { w: 'the countryside', zh: '乡下、农村' },
      { w: 'vegetable garden', zh: '菜园' },
      { w: 'pick tomatoes', zh: '摘西红柿（pick 采摘）' },
      { w: 'carry water', zh: '提水、运水' },
      { w: 'my little helper', zh: '我的小帮手' }
    ],
    qs: [
      { kind: 'judge', q: 'Kate visits her grandpa on Sunday.', ans: true },
      { kind: 'judge', q: 'Kate helps grandpa pick apples.', ans: false },
      { kind: 'cloze', q: 'Kate helps him pick ____ and carry water.', opts: ['tomatoes', 'books', 'flowers'], ans: 0 },
      { kind: 'cloze', q: 'Grandpa gives her a big sweet ____.', opts: ['watermelon', 'potato', 'carrot'], ans: 0 }
    ]
  },
  {
    id: 'r29', title: 'The Night Sky', emoji: '🌙', level: '五年级',
    text: 'Amy looks at the night sky with her dad. She sees the moon and many stars. "The moon goes around the earth," Dad says. "And our earth is a planet. It goes around the sun." Amy counts the stars, but there are too many. "The sky is like a big book. You can read it every night," Dad says with a smile.',
    gloss: 'planet 行星 · earth 地球 · smile 微笑',
    zh: '艾米和爸爸一起看夜空。她看到了月亮和许多星星。"月亮绕着地球转，"爸爸说，"我们的地球是一颗行星，它绕着太阳转。"艾米数星星，可是星星太多了。"天空就像一本大书，你每晚都能读它，"爸爸笑着说。',
    notes: [
      { w: 'the night sky', zh: '夜空' },
      { w: 'goes around the earth', zh: '绕着地球转（go around 绕着……转）' },
      { w: 'planet', zh: '行星' },
      { w: 'counts the stars', zh: '数星星' },
      { w: 'with a smile', zh: '微笑着' }
    ],
    qs: [
      { kind: 'judge', q: 'The moon goes around the earth.', ans: true },
      { kind: 'judge', q: 'The earth goes around the moon.', ans: false },
      { kind: 'cloze', q: 'Our earth is a ____.', opts: ['planet', 'star', 'moon'], ans: 0 },
      { kind: 'cloze', q: 'The sky is like a big ____, Dad says.', opts: ['book', 'boat', 'ball'], ans: 0 }
    ]
  },
  {
    id: 'r30', title: 'An Email to a Pen Friend', emoji: '✉️', level: '五年级',
    text: 'Dear Lucy,\nMy name is Mingming. I am ten years old. I live in Beijing with my parents. I like reading and playing ping-pong. My favourite food is dumplings. What about you? What do you like doing? Please write to me soon. I want to be your pen friend.\nYours,\nMingming',
    gloss: 'pen friend 笔友 · favourite 最喜爱的 · write back 回信',
    zh: '亲爱的露西：我叫明明，今年十岁。我和爸爸妈妈住在北京。我喜欢读书和打乒乓球。我最喜欢的食物是饺子。你呢？你喜欢做什么？请快点给我回信吧，我想成为你的笔友。明明白',
    notes: [
      { w: 'pen friend', zh: '笔友（pen pal 也常见）' },
      { w: 'live in Beijing', zh: '住在北京（live in 住在）' },
      { w: 'favourite food', zh: '最喜欢的食物' },
      { w: 'What about you?', zh: '你呢？（用于反问同样的问题）' },
      { w: 'write to me soon', zh: '快点给我写信' }
    ],
    qs: [
      { kind: 'judge', q: 'Mingming is ten years old.', ans: true },
      { kind: 'judge', q: 'Mingming lives in Shanghai.', ans: false },
      { kind: 'cloze', q: 'I like reading and playing ____.', opts: ['ping-pong', 'the drum', 'the snake'], ans: 0 },
      { kind: 'cloze', q: 'My favourite food is ____.', opts: ['dumplings', 'chips', 'ice cream'], ans: 0 }
    ]
  },
  {
    id: 'r31', title: 'A Test of Patience', emoji: '🌱', level: '五年级',
    text: 'Leo plants a bean in a pot and puts it near the window. He waters it every day, but nothing happens for three days. "Be patient," Mum says. On the fifth day, Leo sees a small green head in the soil! The bean sprout grows taller and taller. Now Leo checks his little plant first every morning.',
    gloss: 'pot 花盆 · patient 有耐心的 · sprout 幼芽',
    zh: '里奥在花盆里种下一颗豆子，把它放在窗边。他每天浇水，可是三天过去了什么动静都没有。"要有耐心，"妈妈说。第五天，里奥看见土里冒出一个绿色的小脑袋！豆芽越长越高。现在里奥每天早上第一件事就是去看他的小植物。',
    notes: [
      { w: 'plants a bean', zh: '种下一颗豆子（plant 种植）' },
      { w: 'waters it every day', zh: '每天给它浇水（water 浇水）' },
      { w: 'Be patient', zh: '要有耐心（patient 耐心的）' },
      { w: 'bean sprout', zh: '豆芽' },
      { w: 'taller and taller', zh: '越来越高（比较级+and+比较级）' }
    ],
    qs: [
      { kind: 'judge', q: 'Leo waters the bean every day.', ans: true },
      { kind: 'judge', q: 'The bean sprout comes out on the third day.', ans: false },
      { kind: 'cloze', q: 'On the fifth day, Leo sees a small green ____ in the soil.', opts: ['head', 'stone', 'bird'], ans: 0 },
      { kind: 'cloze', q: 'The bean sprout grows ____ and taller.', opts: ['taller', 'smaller', 'slower'], ans: 0 }
    ]
  },
  {
    id: 'r32', title: 'The Class Newspaper', emoji: '📰', level: '五年级',
    text: 'Class 4 makes a newspaper together. Amy draws the pictures. Ben writes about the sports day. Lily interviews the head teacher and asks five questions. Sam prints the newspaper on A4 paper. Everyone reads it at break time. "Our newspaper is the best!" they say. Next month, they want to make an English one.',
    gloss: 'interview 采访 · print 打印 · break time 课间',
    zh: '四班一起办了一张报纸。艾米画插图。本写运动会报道。莉莉采访校长，问了五个问题。萨姆用 A4 纸把报纸打印出来。课间大家都来读。"我们的报纸最棒！"他们说。下个月，他们想办一份英文的。',
    notes: [
      { w: 'newspaper', zh: '报纸' },
      { w: 'interviews the head teacher', zh: '采访校长（interview 采访）' },
      { w: 'prints the newspaper', zh: '打印报纸（print 打印）' },
      { w: 'at break time', zh: '在课间' },
      { w: 'make an English one', zh: '办一份英文的（one 代替 newspaper）' }
    ],
    qs: [
      { kind: 'judge', q: 'Lily interviews the head teacher.', ans: true },
      { kind: 'judge', q: 'Ben draws the pictures for the newspaper.', ans: false },
      { kind: 'cloze', q: 'Amy ____ the pictures.', opts: ['draws', 'eats', 'washes'], ans: 0 },
      { kind: 'cloze', q: 'Everyone reads it at ____ time.', opts: ['break', 'bed', 'lunch box'], ans: 0 }
    ]
  },
  {
    id: 'r33', title: 'Rain in the Mountain', emoji: '⛰️', level: '五年级 · 科学',
    text: 'Last summer, Jack climbs a mountain with his uncle. At the foot of the mountain, the sun is bright. But when they get to the top, it begins to rain! "The higher we go, the colder it gets. Clouds often hang around the top," Uncle says. Jack puts on his coat and watches the clouds float below them, like a white sea.',
    gloss: 'at the foot of 在……脚下 · hang around 盘绕 · float 飘浮',
    zh: '去年夏天，杰克和叔叔去爬山。山脚下阳光灿烂。可当他们到达山顶时，天开始下雨了！"山越高越冷，云常常绕在山顶，"叔叔说。杰克穿上外套，看云在他们脚下飘浮，像一片白色的海。',
    notes: [
      { w: 'at the foot of the mountain', zh: '在山脚下' },
      { w: 'the higher...the colder', zh: '越高越冷（the+比较级, the+比较级）' },
      { w: 'hang around the top', zh: '盘绕在山顶' },
      { w: 'puts on his coat', zh: '穿上外套（put on 穿上）' },
      { w: 'float below them', zh: '在他们脚下飘浮' }
    ],
    qs: [
      { kind: 'judge', q: 'It begins to rain at the foot of the mountain.', ans: false },
      { kind: 'judge', q: 'The higher they go, the colder it gets.', ans: true },
      { kind: 'cloze', q: 'When they get to the top, it begins to ____.', opts: ['rain', 'snow', 'shine'], ans: 0 },
      { kind: 'cloze', q: 'Jack watches the clouds float below them, like a white ____.', opts: ['sea', 'bird', 'horse'], ans: 0 }
    ]
  },
  {
    id: 'r34', title: 'The School Trip', emoji: '🚌', level: '六年级',
    text: 'Class 6 goes on a trip to the science museum. On the bus, the children sing songs together. At the museum, they see a real rocket and a robot that can talk. "Do not touch the exhibits," the guide says. The robot answers all the questions and even tells a joke. On the way back, everyone sleeps on the bus. What a wonderful day!',
    gloss: 'museum 博物馆 · exhibit 展品 · guide 讲解员',
    zh: '六班去科学博物馆研学。在大巴上，孩子们一起唱歌。在博物馆里，他们看到了真正的火箭和会说话的机器人。"不要触摸展品，"讲解员说。机器回答了所有问题，还讲了个笑话。回程路上，大家都在车上睡着了。多么美妙的一天！',
    notes: [
      { w: 'goes on a trip', zh: '去研学、去旅行' },
      { w: 'a real rocket', zh: '真正的火箭（real 真实的）' },
      { w: 'Do not touch...', zh: '不要触摸……（touch 触摸）' },
      { w: 'tells a joke', zh: '讲了个笑话' },
      { w: 'What a wonderful day!', zh: '多么美妙的一天！（感叹句）' }
    ],
    qs: [
      { kind: 'judge', q: 'Class 6 visits a science museum.', ans: true },
      { kind: 'judge', q: 'The children touch the exhibits.', ans: false },
      { kind: 'cloze', q: 'They see a real ____ and a talking robot.', opts: ['rocket', 'train', 'horse'], ans: 0 },
      { kind: 'cloze', q: 'On the way back, everyone ____ on the bus.', opts: ['sleeps', 'cries', 'sings'], ans: 0 }
    ]
  },
  {
    id: 'r35', title: 'Grandma\'s Recipe', emoji: '🍲', level: '六年级',
    text: 'Every winter, Emma\'s grandma makes chicken soup. Emma asks, "Why does your soup taste so good?" Grandma smiles, "There is no secret. I cook it slowly and wait." The soup cooks for three hours. Emma learns that good things take time. Now she helps Grandma in the kitchen and writes the recipe in her notebook.',
    gloss: 'recipe 食谱 · slowly 慢慢地 · take time 花时间',
    zh: '每年冬天，艾玛的奶奶都会炖鸡汤。艾玛问："为什么您的汤这么好喝？"奶奶笑了："没有秘诀，我只是慢慢地炖、耐心地等。"汤要炖三个小时。艾米明白了：好东西需要时间。现在她会在厨房帮奶奶，并把食谱记在本子上。',
    notes: [
      { w: 'makes chicken soup', zh: '炖鸡汤' },
      { w: 'taste so good', zh: '尝起来这么好喝（taste 尝起来）' },
      { w: 'I cook it slowly', zh: '我慢慢地炖（slowly 慢慢地）' },
      { w: 'good things take time', zh: '好东西需要时间' },
      { w: 'writes the recipe', zh: '把食谱记下来' }
    ],
    qs: [
      { kind: 'judge', q: 'Grandma cooks the chicken soup slowly.', ans: true },
      { kind: 'judge', q: 'The soup cooks for thirty minutes.', ans: false },
      { kind: 'cloze', q: "Why does your soup ____ so good?", opts: ['taste', 'look', 'sound'], ans: 0 },
      { kind: 'cloze', q: 'Emma learns that good things ____ time.', opts: ['take', 'make', 'play'], ans: 0 }
    ]
  },
  {
    id: 'r36', title: 'Stars in the School Pool', emoji: '🏅', level: '六年级',
    text: 'Nina is afraid of water, but she wants to swim like her big brother. Every Saturday, she practises in the school pool. At first, she can only blow bubbles. Then she learns to float, and then to kick. Today is the small test. Nina swims from one end to the other! Her coach gives her a star sticker. "You are a star now," he says.',
    gloss: 'practise 练习 · float 漂浮 · coach 教练',
    zh: '妮娜怕水，但她想像哥哥一样游泳。每周六她都在学校泳池练习。一开始她只会吐泡泡。然后她学会了漂浮，接着学会了打腿。今天是小型测验，妮娜从泳池的一端游到了另一端！教练给了她一颗星星贴纸。"你现在就是一颗星，"他说。',
    notes: [
      { w: 'is afraid of water', zh: '怕水（be afraid of 害怕）' },
      { w: 'practises in the pool', zh: '在泳池里练习（practise 练习）' },
      { w: 'blow bubbles', zh: '吐泡泡' },
      { w: 'from one end to the other', zh: '从一端到另一端' },
      { w: 'star sticker', zh: '星星贴纸' }
    ],
    qs: [
      { kind: 'judge', q: 'Nina practises every Saturday.', ans: true },
      { kind: 'judge', q: 'Nina can swim better than her brother at first.', ans: false },
      { kind: 'cloze', q: 'At first, she can only blow ____.', opts: ['bubbles', 'balloons', 'fires'], ans: 0 },
      { kind: 'cloze', q: 'Her coach gives her a ____ sticker.', opts: ['star', 'moon', 'cat'], ans: 0 }
    ]
  }
];

const GOLD_RATE = 0.10;          // 稀有"超新星"贴纸概率
const COIN_NEW = 8;              // 新词拼对奖励（v35 再平衡：10 → 8，英语核心占比从 ~60% 降到 ~45%）
const COIN_REVIEW = 2;           // 复习正确奖励（v21 收紧：5 → 3；v35 再平衡：3 → 2）
const COIN_QUEST_BONUS = 15;     // 完成每日任务奖励（v35 再平衡：20 → 15）
const COIN_BOSS = 50;            // 周日 BOSS 挑战通关奖励
const HINT_COST = 2;             // 提示费用（直接花金币）
const COIN_CHALLENGE_NEW = 5;    // 高年级挑战词新词加成（难度越高越值钱）
const COIN_CHALLENGE_REVIEW = 2; // 挑战词复习加成
const STAR_BOX_COST = 80;        // 神秘星盒单价（每天限 2 个）
const SHIELD_COST = 500;         // 金币兑换连击护盾（v21 新增出口）
const SHIELD_MAX = 5;            // 护盾持有上限（每周自动补 2 张也在上限内）
const ITEM_HINT_COST = 30;       // 锦囊道具单价（v48：Boss战/竞技场/塔防/地球仪中移除 2 个错误项）
const ITEM_HINT_MAX = 5;         // 锦囊持有上限（道具，与拼写提示 HINT_COST 区分）
const CUBES_COIN = { easy: 4, medium: 6, hard: 9 };   // 立体建造舱每关金币（家长 2026-12-05 拍板：首次答对才有，走 earnScaled 递减）
const BATTLE_COIN = { win: 6, draw: 3, lose: 1 };    // 城堡攻防战一局金币（家长 2026-12-06 拍板：胜/平/负，走 earnScaled 递减）
const GAME_DAILY = { td: 5, cubes: 5, battle: 5, cinder: 5 };   // 游戏模块每天最多开局次数（家长 2026-12-13 拍板：防沉迷，各模块独立、开局即计、暂定 5 次）

/* ============================================================
 * 版本更新日志：页面刷新检测到 APP_VERSION 变化时弹一次（见 app.js）
 * 键 = 版本号；只维护"当前版本"一条即可——升级用户永远看最新一版的日志
 * 发版时在这里补一条（items: [emoji, 标题, 一句话说明]）
 * ============================================================ */
const RELEASE_NOTES = {
  v53: {
    emoji: '⭐',
    title: '伙伴出新玩法：星光等级 + 今日委托；信标远征题目翻倍；语文英语内容大补充',
    items: [
      ['⭐', '伙伴星光等级', '伙伴长到最终形态后不再封顶：每喂 8 次能量块点亮一颗星，星光越多光环越亮'],
      ['📋', '今日委托', '伙伴每天布置 3 件学习小事（读一篇小古文、打一局信标远征……），做到了自动打勾：每件 +3 金币、亲密度 +1，三件全完成再 +10 金币'],
      ['📖', '伙伴故事', '亲密度越高，和伙伴的故事解锁越多，一共 8 章'],
      ['💡', '伙伴天赋', '每种伙伴一个天赋，分三级：一开始就有 1 级，长到最终形态升 2 级，点亮 3 颗星升 3 级。星球机器人每天补锦囊，星际猫每周多补护盾，机械小恐龙每喂几次免单一次，深空小紫人让信标远征的快问倒计时更长'],
      ['⚡', '信标远征·快问', '打怪途中会弹出一道「快问」：游戏不暂停，倒计时答题（10 秒，最难的题 8 秒），答对放支援炮火打最前面的怪；首领的三题答完后，剩下的时间连续出快问。每关大约 7 题变成 15 题，局长不变'],
      ['📈', '信标远征·更难了', '英语、语文、数学、科学四片大陆各分三档题型，一关比一关难；连对 3 题再升一档，连错 2 题降一档。英语大陆从「看词选义」一种题型扩到五种：看词选义、听音选义、中文选英文、补全单词、语境选词'],
      ['🎯', '错题来袭', '在远征里答错的题会再出现；语文、数学、科学、KET 对话、单词保卫战的错题也接进来了，答对当场出本 +1 金币'],
      ['📚', '语文内容大补充', '小古文从 40 则加到 83 则（鹬蚌相争、惊弓之鸟、叶公好龙、论语、诫子书……），阅读从 36 篇加到 56 篇'],
      ['💬', '英语内容大补充', 'KET 补全对话从 40 段加到 100 段，英语小短文从 36 篇加到 56 篇；每日一星从 60 张加到 96 张'],
      ['🔁', '重温模式', '小古文、阅读、KET 对话、英语小短文全部做完后会标「已读完 · 重温模式」，换着出旧内容；英语小短文不再一直停在第一篇'],
      ['🎓', '每日加餐更好找', '竖屏的时候，学科宫格上方多了一条可以左右滑的加餐快捷条，点一下直接进'],
      ['🛠️', '顺手修的', '家长面板多了一张「内容余量」表，每个模块还剩多少没学一眼看清']
    ]
  },
  v52: {
    emoji: '🗺️',
    title: '信标远征五片大陆全部开通：一关一局，最后一片四科混合拔高',
    items: [
      ['🏰', '一关一局', '信标远征改成每片大陆 3 关、每关 5 波：守住第 N 关才开第 N+1 关，三关都守住就是征服这片大陆'],
      ['🔢', '数学·数字峡谷', '第 1~2 波口算，第 3~4 波竖式、单位换算、周长面积和应用题，首领考两步应用题。答错会把每一步怎么算写在卡上'],
      ['🌋', '科学·星尘火山', '先出你在科学星系做过的课：第 1~2 波判断对错，第 3 波起四选一。答错会把讲解写在卡上'],
      ['👑', '综合·群英台地', '数学、语文、英语、科学轮着出题，题型经常换：找错题、诗句理解、成语、作者、补全单词、科学拔高题。选错了会告诉你错在哪；首领波会把这一局答错的题再考一次'],
      ['🔬', '科学题库扩充', '科学星系的题库从 81 道加到 185 道，同一课的题换着出；另外 40 道拔高题只在群英台地出'],
      ['🎮', '每天 5 次', '单词保卫战、城堡攻防战、立体建造舱、信标远征每天各玩 5 次，到数明天再来'],
      ['🛠️', '顺手修的', '单词保卫战三年级上册的单元点不开，修好了；环球求知号找大洲、大洋「怎么点都说没点中」修好了，还给大洲上了颜色，认一认里加了「大洲大洋」']
    ]
  },
  v51: {
    emoji: '🔥',
    title: '信标远征：英语冰原 + 语文沼泽，两片大陆一起守',
    items: [
      ['🔥', '信标远征', '全新 3D 塔防大陆：电脑指挥自己建塔打怪，你答题赚金币养塔。一局 5 波，第 5 波首领'],
      ['❄️', '英语·霜落雪原', '外研版四上词汇，看单词选中文。会读单词，可以随时点 🔊 再听一遍'],
      ['🌿', '语文·萤火沼泽', '新开语文大陆，题越打越难：第 1~2 波考字形辨析和量词，第 3~4 波考五言诗句接龙，首领波考七言接龙。诗句不朗读，得自己背'],
      ['✨', '星火', '答对 3 题攒 1 颗星火（最多 3 颗），点一下击落全场的怪。答错不惩罚，也给点金币'],
      ['⚔️', '首领破盾', '第 5/10/15 波首领来了，连答 3 题，每答对 1 题削它三分之一血'],
      ['🧭', '大陆地图', '首页可以先选大陆，数学 / 地理 / 科学三片还没开通，先把英语和语文守住'],
      ['🌍', '顺手修的', '环球求知号第 9 题点不动的问题修好了；平板上网页不会再被锁成竖屏；单词保卫战默认先出本学期（四上）的词，还加了中→英挑战档；城堡攻防战可以选题库范围和题目方向，电脑出兵速度三档；立体建造舱「先想后转」不再出无解的题；跟伙伴聊天超时会提示，不再一直转圈']
    ]
  },
  v50: {
    emoji: '⚔️',
    title: '城堡攻防战：答对单词，士兵才全力冲锋！',
    items: [
      ['⚔️', '城堡攻防战', '全新 3D 实时对战：把手牌拖到战场自己这边，答一道单词题——答对了士兵全力冲锋。推掉对方王塔立刻赢；3 分钟到了就比谁推的塔多'],
      ['😢', '答错也不卡住', '答错的兵会变成"小哭包"：攻击减半、走得慢，但照样向前冲。正确答案会亮出来，这个词本局稍后再考一次'],
      ['✨', '智慧祝福', '连续答对 3 题，下一次答对出的兵攻击翻倍！答错只会打断连对，到手的祝福帮你留着'],
      ['🗣️', '语音鼓励', '每次答完题都有鼓励：答对"答对啦！"，答错"再试一次哦"'],
      ['🪙', '金币', '赢 6 枚、平局 3 枚、输了也有 1 枚（当天第一局全额，之后递减）'],
      ['🌱', '试玩版', '目前是一个战场、三种兵、一档电脑；草地小岛、木桥、石城堡和小兵全部由程序画出来。玩过之后还会加兵种和难度']
    ]
  },
  v49: {
    emoji: '🧊',
    title: '立体建造舱上线：转一转、搭一搭、数一数',
    items: [
      ['🧊', '立体建造舱', '全新 3D 积木闯关：拖动旋转积木造型——看一看选出从前面 / 上面 / 左面看到的图形，搭一搭照图纸把积木搭出来，数一数清一共几块（被挡住的也要数！）'],
      ['🌱', '三档难度', '简单可以随便转；中等、困难要先想后转，答完才能转动画面积木验证。首次答对才有金币：简单 4、中等 6、困难 9'],
      ['✅', '答对答错一眼看到', '答对亮绿灯、答错亮红灯并告诉你哪里不对；一局 5 关打完成绩页，点关数可以回看每一关的正确答案'],
      ['💡', '锦囊新用法', '建造舱里也能用锦囊：选择题帮你排除错误选项，搭一搭会把一种正确搭法当"影子"摆 6 秒'],
      ['🏅', '3 枚新徽章', '建造舱首航、空间建筑师、火眼金睛（困难局 5 关全部首次答对）'],
      ['🌈', '顺手修的', '日间模式下环球求知号的 ＋/－ 按钮更清楚了；平板横屏时 3D 画面和题目左右并排，不用来回滚动']
    ]
  },
  v48: {
    emoji: '🛡️',
    title: '单词保卫战上线 + 环球求知号地理新学科 + 锦囊道具',
    items: [
      ['🛡️', '单词保卫战', '全新塔防游戏：外星怪顶着课本单词来入侵，认出它、点对中文意思就能开火！外研版三册教材同步，点错怪会加速，每关最后的头盔大 Boss 要连对 3 个词'],
      ['⏱️', '速度自己选', '觉得太快？主页选「🐢 慢速」慢慢想；拿不准点「🔊 听单词」随时重听；答错的词下一局会再来找你'],
      ['🌍', '环球求知号', '地理新学科上线：转动 3D 地球仪找国家、点省份，答对就点亮世界地图！还有「📖 认一认」学堂，名字全标在图上，零基础随便点'],
      ['🗺️', '地图大升级', '国界省界清晰描边、＋/－ 或双指捏合可放大，小国小省份也点得中；考大洋时不再把答案写在图上啦'],
      ['💡', '锦囊道具', '卡壳神器：答题时排除 2 个错误选项，Boss战/竞技场/塔防/地球仪通用——30🪙 一个，在「成长与奖励」页买，首次更新送 2 个'],
      ['🏅', '8 枚新徽章', '保卫战首胜、满星防线、本学期卫士、全线指挥官、环球启航、环球旅行家、祖国全图、锦囊妙计——去徽章墙看看！']
    ]
  },
  v47: {
    emoji: '🎙️',
    title: '口语星系上线：跟读闯关 + 伙伴聊天',
    items: [
      ['🎙️', '口语星系', '全新模块上线：你的伙伴开口说英语啦！跟读闯关拿 ⭐ 星级，和伙伴聊天不打分——大胆开口就是赢'],
      ['📖', '跟读闯关', '每天 6 题（单词+例句），只看 ⭐ 星级不看分数：每个词标红黄绿、告诉你最想改进的一个音，还能让伙伴点评教发音小窍门'],
      ['🗣️', '和伙伴聊天', '挑一个话题和伙伴用英语聊：AI 陪练不打分、说错也没关系；看不懂的句子点一下就有中文，伙伴每天陪你聊 20 轮'],
      ['⚙️', '家长首次设置', '第一次用要在「口语星系 → ⚙️」填语音识别与 AI 的密钥（语音评测/听写每日各 500 次免费额度），有「🧪 测试连接」一键验证填得对不对']
    ]
  },
  v46: {
    emoji: '📜',
    title: '必背诗词榜 + 场景词卡 + 英语知识地图',
    items: [
      ['📜', '必背诗词榜', '教育部课标推荐的小学必背古诗 75 篇补齐上线：诗词星图新增「必背诗词榜」分区（新增 41 篇，配小故事/译文/重点字词），学完挑战点亮 ⭐'],
      ['🌊', '飞花令海洋模式', '竞技场飞花令新增「🌊海洋」开关：必背榜诗句全部入池，遇到没学过的句子答完会告诉你出处——一边接令一边认新诗'],
      ['🕯️', '每日一诗', '每日加餐新增：每天轮换一首必背诗，点 🔊 听全诗或「学它」直接进学习页'],
      ['🖼️', '场景词卡', '全新模块：12 个场景 72 个词（动物农场/水果篮/书桌文具/我的衣柜…），AI 手绘风插画贴词牌，点词牌听音认词看例句，「考考我」小测答对赢金币'],
      ['🧭', '英语知识地图', '英语错题也能按知识点归类了：拼读词族、KET对话、句子默写、场景词卡的错题都进家长端「🎯知识地图」，带「先复习」提示与复习路线'],
      ['🔧', '若干体验修复', '场景词牌防重叠/不再被边界裁掉、密集词自动收缩成序号点、页面切换残影清理']
    ]
  },
  v45: {
    emoji: '📡',
    title: '更新通道修复 + 江山时序打开方式修正',
    items: [
      ['📡', '补丁刷不出来修复', '部分设备上小修小补一直不生效：页面改成"每次打开优先取最新版"（网络慢 3 秒才用缓存，离线打开不受影响），预缓存改逐文件容错——家里网络不稳也不会卡死更新了'],
      ['🗺️', '江山时序打开方式', '历史地图改为直接新窗口打开（对方网站不支持内嵌），点「打开」即弹新页，返回时切回学习站即可']
    ]
  },
  v44: {
    emoji: '🧠',
    title: '自由拼24 + KET词汇站 + 江山时序 + 白屏修复',
    items: [
      ['🧠', '24点自由拼', '思维挑战的24点大改版：不再选算式，而是给4个数自己拼——加减乘除括号都行，每种新算法 +2🪙（最多3种），拼不出会给参考解法'],
      ['🔤', 'KET词汇站', '每日加餐新模块：1735个KET常用词（A1优先）每日5词打卡——听音读例句、四类小测轮换，学会点亮19个话题的词汇图鉴；答错的词自动回访复习'],
      ['🗺️', '江山时序·历史地图', '亲子共览新入口：2400年中国历史交互地图，拖时间轴看朝代兴衰、点古城看沿革、看李白苏轼的足迹（需联网）'],
      ['🔧', '主科全达白屏修复', 'v40遗留bug：语文「诗句排序」拔高题漏了渲染函数，轮到它就白屏卡死——已修复，300局模拟回归全过'],
      ['💡', '英语拼写求助', '全科自由练的拼写题新增💡提示（亮下一个字母，2🪙/次，和冒险同价）；周日BOSS挑战保持全程无提示'],
      ['🧧', '小古文28→40篇', '新增龟兔竞走 · 猫捕鱼 · 猫斗 · 猴子捞月 · 推敲 · 张良拾履 · 管宁割席 · 王冕僧寺夜读 · 孔融让梨 · 截竿入城 · 田忌赛马 · 大禹治水'],
      ['💬', 'KET对话24→40段', '新增购物问价 · 图书馆借书 · 问路 · 点餐 · 失物招领 · 改约时间 · 家务帮忙等16段生活场景对话'],
      ['✍️', '手写判分修复', '名句填空切手写、孩子自评「写对了」后不再被误记成答错'],
      ['📚', '词库来源', 'KET词汇站词库基于开源项目 Word Atlas（CC BY 4.0）精选文字字段，已过滤不适合小学生的词条']
    ]
  },
  v40: {
    emoji: '🧭',
    title: '知识点地图 + 数独候选数 + 数学知识点闯关',
    items: [
      ['🧭', '知识点地图（家长面板）', '错题按知识点归类，直接告诉你"错在哪、需要先会什么"；周报里也加了一行薄弱点'],
      ['🎯', '知识点小测', '每个错题知识点后面点「测一测」：3 道选择题，全对=会 / 对 2=不稳 / 更少=不会，结果记在本机'],
      ['🗺', '期末复习路线', '从薄弱点顺着先修往回排，每天照着走几条；清单可复制到微信或备忘录'],
      ['📚', '数学知识点闯关', '数学星系新入口：按四上知识点清单补齐 15 个点（大数/角/加法乘法模型/垂直平行/平行四边形梯形/条形统计图/商不变/寻找宝藏），共 68 题'],
      ['🧩', '数独候选数', '数独里可以打小草稿：点数字标候选、一键铺满、只剩一个候选的格子虚线提醒；正式填数后自动擦掉相关候选'],
      ['🔢', '数独都有三档', '四宫、六宫也有简单/中等/困难了：奖励 15~30 / 25~40 / 40~100🪙，每个宫格分别记住自己上次的难度'],
      ['🛠️', '内容纠错', '袋鼠思维"红三角"题会误判、"时钟"题从来不出现、成语繁体字、听写生僻干扰项等 5 处已修']
    ]
  },
  v39: {
    emoji: '🎃',
    title: '只出已学 + Boss拔高 + 新玩法 + 万圣节活动',
    items: [
      ['🎓', '只出已学', 'BOSS挑战和全科自由练只考学过的内容：没开的学科自动少出几题，绝不超纲'],
      ['⚡', 'BOSS拔高题', '基础卷之上追加3道拔高：英语句子拼词 · 语文诗句排序 · 数学两步应用——学过的知识换个考法'],
      ['🧮', '应用题专项', '数学星系新入口：两步计算 · 生活情境 · 6题（归一/租船进一法/返程速度/付钱找零…）'],
      ['💬', 'KET补全对话', '剑桥A2题型启蒙：24段小对话四选一补全，朗读会跳过挖空句防泄题，每日加餐里练'],
      ['🔄', '错题清零闭环', '数学/科学道法/语文的错题答对当场清零 +1🪙——错题本终于能清空啦'],
      ['🏆', '竞技场扩到6项', '新增🌸飞花令（只考你学过的诗）和🔊听写大会（形近字听辨），袋鼠思维满分上调到24'],
      ['📚', '短文24→36篇', '英语每日小短文大扩容，四上同步到六年级梯度'],
      ['🎩', '衣橱27件', '新增9件常驻装扮，再上6件万圣节限定：南瓜头套/幽灵披风/女巫尖帽/蝙蝠发夹/小恶魔角/糖果篮'],
      ['🎃', '万圣节活动', '10/25~11/7：南瓜星盒掉率翻倍、紫橙夜空+南瓜月+糖果雨、完成任务Trick or Treat +10🪙；限定款过期绝版但永久保留'],
      ['🛠️', '一批修复', '口算倒计时退出泄漏、数独多解误判、拼字擂台刷分、多处朗读竞态等十余处隐藏bug']
    ]
  },
  v38: {
    emoji: '🏆',
    title: '竞技场开张 + 写作星系 + 高年级知识启蒙 + 五项体验修复',
    items: [
      ['🏆', '竞技场开张', '四个竞赛玩法专项练：🥊拼字擂台(听音拼词3条命逐轮变难) · 🕵️线索猜诗(线索越早猜中分越高) · 🧧猜成语(看描述猜词) · 🦘袋鼠思维(3/4/5分阶梯+星际迷宫+小小数独)，各自有纪录、破纪录加奖'],
      ['✍️', '写作星系', '58 题写作基本功(好词/扩句/病句/排句/开头结尾) + 小练笔工坊：素材卡引导三格微写作，打字/🎤说整段录音/📷手写拍照任选，爸妈打星点评+帮孩子誊写，作品墙可回看'],
      ['🎓', '高年级知识启蒙', '物理/化学/生物/地理/历史五门 54 题，只讲现象概念不出公式，和课本同步的科学星系分开'],
      ['👀', '护眼提醒修好', '改为任何模块学习都计时(切后台不算)，每满 25 分钟弹窗休息，之前只有英语冒险会计时所以总不弹'],
      ['🔊', '句子朗读不再被打断', '选词填空答对后等整句读完才进下一题，之前 1.4 秒固定跳题把长句拦腰截断'],
      ['🐾', '伙伴进度独立+重置', '新招募的伙伴从蛋壳期重新养起，各伙伴进度独立保留；家长面板新增「重置伙伴成长」按钮'],
      ['🔤', '拼读星系升级', '范词带中文释义 · 点音标连读本族三个词听共同结尾音'],
      ['📚', '默写句库 93→150', '新增 57 句覆盖家人/校园/运动/出行/天气/健康，新词全部配音标和中文'],
      ['🛠️', '本地调试优化', 'localhost 下不启用离线缓存，改完刷新即生效（线上缓存不受影响）']
    ]
  },
  v37: {
    emoji: '🎨',
    title: '大版本：伙伴重设计 + 真人发音 + 三档界面升级 + 内容大扩充',
    items: [
      ['🛰️', '4 款伙伴糖果风重设计', '奶油薄荷机器人/奶油星际猫/薄荷小恐龙/香芋紫小紫人，每款三段独立剪影进化 + 8 个表情自动切换（开心/期待/委屈/星星眼…），18 件装扮全兼容'],
      ['🔊', '词典真人发音', '单词和短句优先播有道词典音频（美音/英音可切），断网自动回退；家长面板可选声音和语速'],
      ['🎨', '三档界面升级', '统一圆角/字号/间距级差 + 学科色顶条/印章 + 立体按钮 + 圆润数字字体(Baloo 2) + 空状态插画 + 分组折叠首页'],
      ['📚', '内容大扩充', '词语实战 25→95 题 · 小古文 16→28 篇 · 阅读短文 24→36 篇 · 四下预习诗 6 首 · 思维挑战 10 类抽 5 · 练习场加单位换算/周长/面积'],
      ['🧮', '口算难度调整', '核心档加强(三位÷一位/×整十/四位数)、挑战档放缓(友好因数)'],
      ['🈶', '全科自由练', '主科全达后解锁 15 题全科混合练习，题多学科全'],
      ['📖', '生词本升级', '原句英文高亮生词 + 音标参考开关'],
      ['👀', '护眼提醒', '累计学习每满 25 分钟弹窗休息提醒(间隔可调)'],
      ['📋', '家长周报', '学习概览新增本周打卡/用时/薄弱项/建议一键查看'],
      ['📜', '古诗多音字修正', '"人未还""不教胡马""草长莺飞"等 11 处朗读纠正'],
      ['💾', '界面细节', '解析面板化(16px 醒目) · 生词卡面板 · 辅助文字提亮 · 修复押韵题双声/拼读求助卡死/短文按钮错位']
    ]
  },
  v34: {
    emoji: '🛠️',
    title: 'v34 版本内容',
    items: [
      ['🐞', '修复 3 个问题', '语文任务行点击无反应、听发音重复计费等'],
      ['🔊', '听发音按需计费', '出题和切词不再自动朗读，求助发音才花币，先让孩子自己想'],
      ['📚', '内容库扩充', '诗词 / 阅读 / 词语 / 古文各新增一批题目'],
      ['✍️', '新增手写板', '中文田字格、英文四线三格，写完对照自评'],
      ['📅', '航行日志点日期', '点日历上的任意一天，看那天学了什么'],
      ['👑', 'BOSS 全科综合大考', '周日 15 题跨学科挑战，失误少奖励多']
    ]
  },
  v35: {
    emoji: '🎉',
    title: '本次更新内容',
    items: [
      ['✍️', '手写板重做', '格子改成方正的小格，范字缩放进格做描红；英文书写不再错位，7 个字母以上的词自动换行'],
      ['🛡️', '护盾修复', '漏学一天自动扣一张护盾保连击；应用挂在后台跨天也会结算，每周补盾不再清掉金币兑换的盾'],
      ['🔤', '拼读星系大扩充', '词族从 6 个增加到 53 个，每组开场先讲发音规律，听单词按钮可以反复点'],
      ['🎁', '星盒与装扮', '装扮掉率从 45% 降到 12%，同时新增 8 件装扮，共 15 件慢慢收集'],
      ['🪙', '金币更平均', '英语核心收益下调、语文和科学道法上调，每个模块玩一轮都有成就感']
    ]
  }
};

/* Leitner 盒子间隔（天） */
const BOX_INTERVALS = [1, 2, 4, 7, 15];

/* ---------- 成就徽章 ----------
 * cond 在关键事件后由 Store.checkBadges() 统一评估，state 为存档对象 */
const ACHIEVEMENTS = [
  { id: 'first-word',   emoji: '🌟', name: '启航之星',   desc: '学会第一个单词',
    cond: s => Object.keys(s.srs).length >= 1 },
  { id: 'words-10',     emoji: '🥉', name: '十词骑士',   desc: '累计学会 10 个词',
    cond: s => Object.keys(s.srs).length >= 10 },
  { id: 'words-50',     emoji: '🥈', name: '词汇探险家', desc: '累计学会 50 个词',
    cond: s => Object.keys(s.srs).length >= 50 },
  { id: 'words-100',    emoji: '🥇', name: '百词王牌',   desc: '累计学会 100 个词',
    cond: s => Object.keys(s.srs).length >= 100 },
  { id: 'streak-3',     emoji: '🔥', name: '三日航程',   desc: '连续打卡 3 天',
    cond: s => s.streak.count >= 3 },
  { id: 'streak-7',     emoji: '🚀', name: '七日远航',   desc: '连续打卡 7 天',
    cond: s => s.streak.count >= 7 },
  { id: 'streak-30',    emoji: '🌕', name: '月球居民',   desc: '连续打卡 30 天',
    cond: s => s.streak.count >= 30 },
  { id: 'streak-100',   emoji: '🏆', name: '百日长征',   desc: '连续打卡 100 天',
    cond: s => s.streak.count >= 100 },
  { id: 'first-gold',   emoji: '✨', name: '超新星时刻', desc: '获得第一张金色超新星贴纸',
    cond: s => Object.values(s.album).some(a => a.gold) },
  { id: 'gold-10',      emoji: '💫', name: '黄金收藏家', desc: '收集 10 张金色超新星贴纸',
    cond: s => Object.values(s.album).filter(a => a.gold).length >= 10 },
  { id: 'album-set',    emoji: '📀', name: '星系大满贯', desc: '集齐任意一个星系的全部贴纸',
    cond: (s, Store) => Store.allPacks().some(p => p.words.length >= 5 && p.words.every(w => s.album[w.word.toLowerCase()])) },
  { id: 'first-speak',  emoji: '🎤', name: '开口之星',   desc: '第一次跟读录音',
    cond: s => s.spoken && Object.keys(s.spoken).length >= 1 },
  { id: 'first-drill',  emoji: '⚡', name: '错词终结者', desc: '完成一次错词挑战',
    cond: s => (s.stats && s.stats.drillsDone) >= 1 },
  { id: 'first-dict',   emoji: '📝', name: '听写小能手', desc: '完成第一次听写小测验',
    cond: s => s.dictations && s.dictations.length >= 1 },
  { id: 'dict-perfect', emoji: '💯', name: '满分听写',   desc: '听写测验拿到满分',
    cond: s => s.dictations && s.dictations.some(d => d.correct === d.total) },
  { id: 'perfect-day',  emoji: '🎯', name: '完美一天',   desc: '任务全对零失误地完成每日冒险',
    cond: s => s.history[s.today.date] && s.history[s.today.date].done && s.today.mistakes === 0 },
  { id: 'first-math',   emoji: '🪐', name: '计算新星',   desc: '完成第一次口算冲刺',
    cond: s => s.math && (s.math.runs || []).length >= 1 },
  { id: 'math-20',      emoji: '🧮', name: '口算小达人', desc: '单次口算冲刺答对 20 题',
    cond: s => s.math && (s.math.best || 0) >= 20 },
  { id: 'planets-10',   emoji: '🌌', name: '行星征服者', desc: '点亮全部 10 颗数学行星',
    cond: s => s.math && (s.math.planets || 0) >= 10 },
  { id: 'pet-max',      emoji: '🤖', name: '机械大师',   desc: '把机器伙伴养成最终形态',
    cond: s => s.pet.fed >= PET_STAGES[PET_STAGES.length - 1].need },
  { id: 'first-think',  emoji: '🧠', name: '思维启航',   desc: '完成第一组思维挑战',
    cond: s => s.stats && (s.stats.thinkDone || 0) >= 1 },
  { id: 'first-write',  emoji: '✍️', name: '小小作家',   desc: '完成第一篇小练笔',
    cond: s => s.writing && s.writing.entries.length >= 1 },
  { id: 'writer-5',      emoji: '🖋️', name: '写作小达人', desc: '完成 5 篇小练笔',
    cond: s => s.writing && s.writing.entries.length >= 5 },
  { id: 'think-10',     emoji: '🧩', name: '思维大师',   desc: '完成 10 组思维挑战',
    cond: s => s.stats && (s.stats.thinkDone || 0) >= 10 },
  { id: 'first-enread', emoji: '📚', name: '阅读启航',   desc: '读完第一篇英语小短文',
    cond: s => s.enRead && s.enRead.reads.length >= 1 },
  { id: 'enread-10',    emoji: '🗞️', name: '阅读达人',   desc: '累计读完 10 篇英语短文',
    cond: s => s.enRead && s.enRead.reads.length >= 10 },
  { id: 'first-outfit', emoji: '🎩', name: '打扮一下',   desc: '获得第一件机器伙伴装扮',
    cond: s => s.pet && s.pet.outfits && s.pet.outfits.owned.length >= 1 },
  { id: 'outfit-all',   emoji: '✨', name: '时装收藏家', desc: '收集全部机器伙伴装扮',
    cond: s => s.pet && s.pet.outfits && s.pet.outfits.owned.length >= PET_OUTFITS.length },
  { id: 'first-box',    emoji: '🎁', name: '星盒初开',   desc: '第一次打开神秘星盒',
    cond: s => s.stats && (s.stats.boxesOpened || 0) >= 1 },
  { id: 'challenge-10', emoji: '🌠', name: '摘星者',     desc: '学会 10 个高年级挑战词',
    cond: (s, Store) => Object.keys(s.srs).filter(id => { const w = Store.findWord(id); return w && w.grade && w.grade > s.settings.grade; }).length >= 10 },
  { id: 'poem-15',      emoji: '🌕', name: '诗心闪耀',   desc: '点亮 15 首诗词',
    cond: s => s.chinese && Object.keys(s.chinese.stars || {}).length >= 15 },
  { id: 'guwen-all',    emoji: '🧧', name: '小古文达人', desc: '读完全部小古文',
    cond: s => s.chinese && s.chinese.guwen && s.chinese.guwen.length >= CN_GUWEN.length },
  { id: 'phonics-first', emoji: '🔤', name: '拼读新星',  desc: '完成第一组词族拼读',
    cond: s => s.phonics && (s.phonics.rounds || 0) >= 1 },
  /* v48：单词保卫战 / 环球求知号 / 锦囊 */
  { id: 'td-first',     emoji: '🛡️', name: '保卫战首胜', desc: '打赢第一场单词保卫战',
    cond: s => s.td && (s.td.plays || 0) >= 1 },
  { id: 'td-star3',     emoji: '🌟', name: '满星防线',   desc: '任意关卡拿到三颗星',
    cond: s => s.td && Object.values(s.td.stars || {}).some(v => v >= 3) },
  { id: 'td-book4a',    emoji: '📒', name: '本学期卫士', desc: '四年级上册每关至少通过一次',
    cond: s => s.td && typeof TD_BOOKS !== 'undefined' && TD_BOOKS.filter(b => b.current).every(b => b.units.every(u => (s.td.stars[u.id] || 0) >= 1)) },
  { id: 'td-all-books', emoji: '🏰', name: '全线指挥官', desc: '三册教材的关卡全部通关',
    cond: s => s.td && typeof TD_BOOKS !== 'undefined' && TD_BOOKS.every(b => b.units.every(u => (s.td.stars[u.id] || 0) >= 1)) },
  { id: 'geo-first',    emoji: '🌍', name: '环球启航',   desc: '完成第一次环球问答',
    cond: s => s.geo && (s.geo.plays || 0) >= 1 },
  { id: 'geo-world-30', emoji: '🧭', name: '环球旅行家', desc: '点亮 30 个国家和地区',
    cond: s => { if (!s.geo || typeof GEO_WORLD === 'undefined') return false; const q = new Set(GEO_WORLD.quiz); return Object.keys(s.geo.lit).filter(n => q.has(n)).length >= 30; } },
  { id: 'geo-china-all', emoji: '🏮', name: '祖国全图',  desc: '点亮全部 34 个省级行政区',
    cond: s => { if (!s.geo || typeof GEO_CHINA === 'undefined') return false; return GEO_CHINA.feats.every(f => s.geo.lit[f[0]]); } },
  { id: 'hint-first',   emoji: '💡', name: '锦囊妙计',   desc: '第一次使用锦囊求助',
    cond: s => s.stats && (s.stats.hintUsed || 0) >= 1 },
  /* 立体建造舱（3D 首发模块） */
  { id: 'cube-first',   emoji: '🧊', name: '建造舱首航', desc: '完成第一局立体建造舱',
    cond: s => s.cubes && (s.cubes.rounds || 0) >= 1 },
  { id: 'cube-30',      emoji: '🏗️', name: '空间建筑师', desc: '立体建造舱累计首次答对 30 关',
    cond: s => s.cubes && (s.cubes.firstTry || 0) >= 30 },
  { id: 'cube-perfect', emoji: '💎', name: '火眼金睛',   desc: '困难局 5 关全部首次答对',
    cond: s => s.cubes && (s.cubes.perfectHard || 0) >= 1 }
];

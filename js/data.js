// 数据层：剧情轮次、过渡配置
window.GameData = {
  // ==================== 配乐配置 ====================
  // 开场场景BGM
  introBgm: "assets/audio/bgm_intro.mp3",

  // 视频场景不额外播放 BGM，使用 assets/video/intro.mp4 自带音轨。
  videoBgm: null,

  // 视频后转场图未配置音乐。
  videoEndBgm: null,

  // 六轮选择BGM
  choiceBgm: "assets/audio/bgm_choice.mp3",

  // Boss 过渡图未配置音乐；如需添加，可填写音频路径。
  transitionBgm: null,

  // Boss战BGM
  bossBgm: {
    dragon: "assets/audio/battle_dragon.mp3",   // 灵脉龙王战
    greed: "assets/audio/battle_greed.mp3",    // 贪饕魇战
    mirror: "assets/audio/battle_mirror.mp3"   // 鉴我心战
  },

  // 结局BGM
  endingBgm: {
    zhenhai: "assets/audio/ending_zhenhai.mp3", // 镇海结局
    yuchao: "assets/audio/ending_yuchao.mp3",   // 余潮结局
    zhaoxin: "assets/audio/ending_zhaoxin.mp3", // 照心结局
    zheji: "assets/audio/ending_zheji.mp3"      // 折戟结局
  },

  // 开场图片配置
  introImages: [
    { src: "assets/bg/intro/intro-1.webp", alt: "开场画面1" },
    { src: "assets/bg/intro/intro-2.webp", alt: "开场画面2" },
    { src: "assets/bg/intro/intro-3.webp", alt: "开场画面3" }
  ],
  introSwitchDelay: 5000,

  // 视频后转场图片配置
  videoEndImages: [
    { src: "assets/bg/video-end/video-end-1.webp", alt: "转场画面1" },
    { src: "assets/bg/video-end/video-end-2.webp", alt: "转场画面2" },
    { src: "assets/bg/video-end/video-end-3.webp", alt: "转场画面3" }
  ],
  videoEndSwitchDelay: 5000,

  // 六轮选择背景图配置
  rounds: [
    {
      title: "第一轮｜海岸对峙",
      desc: "海啸之后，虾兵蟹将逼近海岸，人类防线展开。你选择——",
      bg: "assets/bg/choice-round-01.webp",
      options: [
        { label: "前线迎击", path: "suppress", point: 1, detail: "潮声压低，边线未明。" },
        { label: "原地观察", path: "protect", point: 1, detail: "沙纹重叠，影子先行。" },
        { label: "稳固防线", path: "balance", point: 1, detail: "旧桩入水，灯火不偏。" }
      ]
    },
    {
      title: "第二轮｜资源争夺",
      desc: "人类在海边作业，海洋生物上前阻止。你选择——",
      bg: "assets/bg/choice-round-02.webp",
      options: [
        { label: "驱离海族", path: "suppress", point: 1, detail: "网痕收紧，潮沫无言。" },
        { label: "暂停作业", path: "protect", point: 1, detail: "木声暂歇，水色仍深。" },
        { label: "划分区域", path: "balance", point: 1, detail: "一道浅痕，分开两种回响。" }
      ]
    },
    {
      title: "第三轮｜冲突爆发",
      desc: "人类工具与海洋生物发生碰撞，冲突开始扩大。你选择——",
      bg: "assets/bg/choice-round-03.webp",
      options: [
        { label: "清理现场", path: "suppress", point: 1, detail: "碎响入泥，众声难辨。" },
        { label: "持续观察", path: "protect", point: 1, detail: "浪尖停住，雾里有眼。" },
        { label: "隔离双方", path: "balance", point: 1, detail: "两处灯影，隔着一层水。" }
      ]
    },
    {
      title: "第四轮｜海水异动",
      desc: "海水逆流，灵脉波动开始影响战场。你选择——",
      bg: "assets/bg/choice-round-04.webp",
      options: [
        { label: "压制海族", path: "suppress", point: 1, detail: "逆潮卷回，因果不语。" },
        { label: "限制人群", path: "protect", point: 1, detail: "岸火稍暗，深处未眠。" },
        { label: "引导水流", path: "balance", point: 1, detail: "水线改道，余声绕行。" }
      ]
    },
    {
      title: "第五轮｜接近灵脉",
      desc: "灵脉剧烈波动，人类与海洋生物仍在对峙。你选择——",
      bg: "assets/bg/choice-round-05.webp",
      options: [
        { label: "强制镇压", path: "suppress", point: 2, detail: "重影合拢，裂口无名。" },
        { label: "维持现状", path: "protect", point: 2, detail: "旧痕未退，灯还悬着。" },
        { label: "重构秩序", path: "balance", point: 2, detail: "三更潮色，重排暗线。" }
      ]
    },
    {
      title: "第六轮｜最终选择",
      desc: "海底深处，龙王与灵脉融合的形体逐渐显现。你选择——",
      bg: "assets/bg/choice-round-06.webp",
      options: [
        { label: "接近核心", path: "suppress", point: 1, detail: "黑鳞近处，心火无声。" },
        { label: "稳定外围", path: "protect", point: 1, detail: "外潮未落，灯影尚存。" },
        { label: "处理冲突", path: "balance", point: 1, detail: "两声相叠，答案沉底。" }
      ]
    }
  ],

  // 过渡配置（保留过渡图效果）
  transitions: {
    dragon: {
      image: "assets/transition/transition-dragon.webp",
      title: "暴走·灵脉龙王",
      text: "镇压之火逼近海底，灵脉龙影于潮声中暴走。"
    },
    greed: {
      image: "assets/transition/transition-greed.webp",
      title: "贪饕魇",
      text: "守护之念照见岸上贪欲，无数剪影聚成黑潮。"
    },
    mirror: {
      image: "assets/transition/transition-mirror.webp",
      title: "鉴我心",
      text: "折中之路映出火与水，另一个哪吒在灵脉中睁眼。"
    }
  },

  // 路线名称映射
  routeNames: {
    suppress: "镇压之路",
    protect: "守护之路",
    balance: "折中之途"
  },

  // 路线到Boss Key的映射
  routeToBossMap: {
    suppress: "dragon",   // 镇压 → 灵脉龙王
    protect: "greed",     // 守护 → 贪饕魇
    balance: "mirror"     // 折中 → 鉴我心
  },

  // Boss战斗背景图配置
  // 统一使用 PNG；替换同名图片即可改变不同 Boss 对战阶段的全屏背景。
  battleBackgrounds: {
    default: "assets/bg/battle/battle-default.webp",
    dragon: "assets/bg/battle/battle-dragon.webp",
    greed: "assets/bg/battle/battle-greed.webp",
    mirror: "assets/bg/battle/battle-mirror.webp"
  },

  // ==================== 卡牌战斗配置 ====================
  // Boss配置
  BOSSES: {
    dragon: {
      key: "dragon",
      name: "暴走·灵脉龙王",
      hp: 5,
      aggression: 0.68,
      allowAttack: true,
      image: "assets/boss/dragon.webp",
      intro: "你又一次来到这里。这一次，你要镇压的不是我，而是整片海。",
      rule: "正常难度。可使用：火尖枪 / 混天绫 / 莲心灯。"
    },
    greed: {
      key: "greed",
      name: "贪饕魇",
      hp: 5,
      aggression: 0.60,
      allowAttack: false,
      image: "assets/boss/greed.webp",
      intro: "海中的光，岸上的粮，深处的矿。凡可取者，皆可取。",
      rule: "火尖枪无法使用。可使用：混天绫 / 莲心灯。"
    },
    mirror: {
      key: "mirror",
      name: "鉴我心",
      hp: 8,
      aggression: 0.80,
      allowAttack: true,
      image: "assets/boss/mirror.webp",
      intro: "你没有离开任何一边。也没有真正站向任何一边。",
      rule: "Boss 血量 8。坚持 7 回合不败后获得【照心水】。第 5 回合起触发资源崩塌。"
    }
  },

  // 结局配置
  ENDINGS: {
    zhenhai: {
      title: "结局一｜镇海",
      text: "灵脉被强行镇压。海啸停止，陈塘关恢复平静。海底却陷入长久沉寂。\n\n你终结了混乱，也终结了一部分世界。"
    },
    yuchao: {
      title: "结局二｜余潮",
      text: "灵脉被部分保住。贪饕魇退入黑潮。人类与海洋的摩擦仍未停止。\n\n你守住了世界，却无法阻止它再次被吞噬。"
    },
    zhaoxin: {
      title: "结局三｜照心",
      text: "灵脉部分稳定。人类与海洋继续共存，也继续对峙。\n\n你没有解决问题，你只是让它继续存在。"
    },
    zheji: {
      title: "失败结局｜折戟",
      text: "火尖枪坠入海底。混天绫被黑潮卷走。莲心灯熄灭在幕布前。\n海面再次升起。戏台灯光渐暗。\n\n你未能完成选择，却已经承担代价。"
    }
  },

  // 结局图片配置
  ENDING_IMAGES: {
    zhenhai: [
      { src: "assets/ending/zhenhai-1.webp", alt: "镇海结局1" },
      { src: "assets/ending/zhenhai-2.webp", alt: "镇海结局2" },
      { src: "assets/ending/zhenhai-3.webp", alt: "镇海结局3" }
    ],
    yuchao: [
      { src: "assets/ending/yuchao-1.webp", alt: "余潮结局1" },
      { src: "assets/ending/yuchao-2.webp", alt: "余潮结局2" },
      { src: "assets/ending/yuchao-3.webp", alt: "余潮结局3" }
    ],
    zhaoxin: [
      { src: "assets/ending/zhaoxin-1.webp", alt: "照心结局1" },
      { src: "assets/ending/zhaoxin-2.webp", alt: "照心结局2" },
      { src: "assets/ending/zhaoxin-3.webp", alt: "照心结局3" }
    ],
    zheji: [
      { src: "assets/ending/zheji-1.webp", alt: "折戟结局1" },
      { src: "assets/ending/zheji-2.webp", alt: "折戟结局2" },
      { src: "assets/ending/zheji-3.webp", alt: "折戟结局3" }
    ]
  },

  ENDING_SWITCH_DELAY: 5000,

  // 卡牌定义
  CARD_DEFS: {
    attack: { id: "attack", name: "火尖枪", img: "assets/cards/huojianqiang.webp", fallback: "火尖枪" },
    defend: { id: "defend", name: "混天绫", img: "assets/cards/huntianling.webp", fallback: "混天绫" },
    heal: { id: "heal", name: "莲心灯", img: "assets/cards/lianxindeng.webp", fallback: "莲心灯" },
    final: { id: "final", name: "照心水", img: "assets/cards/zhaoxinshui.webp", fallback: "照心水" }
  },

  // 战斗牌堆
  BATTLE_DECK: [
    "attack", "attack", "attack", "attack", "attack",
    "defend", "defend", "defend", "defend",
    "heal", "heal", "heal"
  ],

  // 战斗常量
  HAND_LIMIT: 5,
  INITIAL_DRAW: 3,
  TURN_DRAW: 2,
  ACTION_TIME_LIMIT: 15,
  ENEMY_ACTION_DELAY: 650
};

import type { GameEvent, EventContext } from '../types/game';

export const EVENTS: GameEvent[] = [
  {
    id: 'distress-cargo',
    title: '遇险商船',
    description: '一艘商船发出求救信号，它的引擎已损坏，船上有一些货物。你可以选择救援或继续航行。',
    icon: '🆘',
    choices: [
      {
        id: 'rescue',
        label: '救援',
        description: '提供帮助，可能获得货物奖励',
        result: {
          credits: 200,
          cargo: [{ goodId: 'medicine', quantity: 3 }],
          message: '你成功救援了商船！船长赠送你 200 金币和 3 单位医疗物资作为感谢。',
        },
      },
      {
        id: 'ignore',
        label: '无视',
        description: '继续航行，不承担风险',
        result: {
          message: '你选择了继续航行，心中略感愧疚。',
        },
      },
    ],
    weight: {
      baseWeight: 10,
      category: 'opportunity',
      planetAffinity: 'trade',
      dangerZoneBoost: 0.3,
    },
  },
  {
    id: 'space-storm',
    title: '太空风暴',
    description: '突如其来的太空风暴席卷了你的飞船！护盾正在受到冲击。',
    icon: '🌪️',
    choices: [
      {
        id: 'shield',
        label: '全功率护盾',
        description: '消耗护盾值抵御风暴',
        result: {
          shield: -20,
          message: '护盾抵挡了大部分冲击，但损失了 20 点护盾值。',
        },
      },
      {
        id: 'evade',
        label: '紧急规避',
        description: '尝试机动躲避，可能损失货物',
        result: {
          removeCargo: true,
          message: '规避过程中部分货物从货仓甩出，损失了一些货物。',
        },
      },
    ],
    weight: {
      baseWeight: 12,
      category: 'danger',
      planetAffinity: 'any',
      dangerZoneBoost: 1.5,
    },
  },
  {
    id: 'derelict-ship',
    title: '废弃飞船',
    description: '你发现一艘漂浮在太空中的废弃飞船，看起来已经很久没有人了...',
    icon: '🛸',
    choices: [
      {
        id: 'board',
        label: '登船搜索',
        description: '可能找到宝物，但也可能有危险',
        result: {
          credits: 800,
          shield: -10,
          message: '你找到了一些被遗忘的财物（+800金币），但飞船的自动防御系统损坏了你的护盾（-10）。',
        },
      },
      {
        id: 'salvage',
        label: '远程回收',
        description: '安全但收益较少',
        result: {
          credits: 250,
          message: '你远程回收了部分可用部件，获得了 250 金币。',
        },
      },
      {
        id: 'leave',
        label: '离开',
        description: '不冒险，继续前进',
        result: {
          message: '你谨慎地离开了废弃飞船。',
        },
      },
    ],
    weight: {
      baseWeight: 8,
      category: 'exploration',
      planetAffinity: 'industrial',
      dangerZoneBoost: 0.8,
    },
  },
  {
    id: 'friendly-trader',
    title: '友好商人',
    description: '一位独行商人邀请你进行一次私下交易，价格比市场更优惠。',
    icon: '🤝',
    choices: [
      {
        id: 'buy-food',
        label: '购买食品',
        description: '用 150 金币购买 5 单位食品',
        result: {
          credits: -150,
          cargo: [{ goodId: 'food', quantity: 5 }],
          message: '你用优惠的价格买到了 5 单位合成食品！',
        },
      },
      {
        id: 'buy-crystal',
        label: '购买水晶',
        description: '用 600 金币购买 3 单位水晶',
        result: {
          credits: -600,
          cargo: [{ goodId: 'crystal', quantity: 3 }],
          message: '这笔交易太划算了！你获得了 3 单位能量水晶。',
        },
      },
      {
        id: 'decline',
        label: '婉拒',
        description: '不参与交易',
        result: {
          message: '你婉拒了商人的邀请，继续航行。',
        },
      },
    ],
    weight: {
      baseWeight: 10,
      category: 'trade',
      planetAffinity: 'trade',
      dangerZoneBoost: 0,
    },
  },
  {
    id: 'asteroid-field',
    title: '小行星带',
    description: '航线前方出现了密集的小行星带，你需要做出选择。',
    icon: '☄️',
    choices: [
      {
        id: 'through',
        label: '穿越小行星带',
        description: '快速但有碰撞风险',
        result: {
          shield: -30,
          credits: 400,
          message: '你在小行星间穿梭时采集到了一些稀有矿物（+400金币），但护盾受到了损伤（-30）。',
        },
      },
      {
        id: 'around',
        label: '绕道而行',
        description: '安全但浪费时间',
        result: {
          credits: -50,
          message: '绕道消耗了更多燃料，损失了 50 金币。',
        },
      },
    ],
    weight: {
      baseWeight: 10,
      category: 'danger',
      planetAffinity: 'resource',
      dangerZoneBoost: 1.2,
    },
  },
  {
    id: 'mining-accident',
    title: '矿难事故',
    description: '前方矿区传来紧急求救信号，一座采矿设施发生了爆炸！',
    icon: '💥',
    choices: [
      {
        id: 'rescue-miners',
        label: '救援矿工',
        description: '冒着风险救援，可能获得丰厚回报',
        result: {
          credits: 500,
          shield: -15,
          message: '你成功救出了几名矿工，矿业公司赠送你 500 金币作为感谢，但飞船在救援中受损（-15护盾）。',
        },
      },
      {
        id: 'salvage-ore',
        label: '趁火打劫',
        description: '趁乱采集散落的矿石',
        result: {
          cargo: [{ goodId: 'ore', quantity: 5 }],
          message: '你采集到了 5 单位散落的矿石，但心里有些不安...',
        },
      },
      {
        id: 'report',
        label: '发送求救信号',
        description: '通知救援队，安全但无直接收益',
        result: {
          credits: 50,
          message: '你向最近的空间站发送了求救信号，获得了 50 金币的通报奖励。',
        },
      },
    ],
    weight: {
      baseWeight: 5,
      category: 'danger',
      planetAffinity: 'resource',
      dangerZoneBoost: 0.5,
    },
  },
  {
    id: 'pirate-ambush',
    title: '海盗伏击',
    description: '几艘海盗船从小行星后方冲出，准备拦截你的飞船！',
    icon: '☠️',
    choices: [
      {
        id: 'fight',
        label: '迎战',
        description: '与海盗正面交锋',
        result: {
          shield: -25,
          credits: 300,
          message: '经过激烈交火，你击退了海盗并缴获了 300 金币战利品，但护盾受损严重（-25）。',
        },
      },
      {
        id: 'flee',
        label: '全速逃跑',
        description: '尝试逃离战场',
        result: {
          shield: -10,
          credits: -100,
          message: '你全速逃离，部分货物被海盗抢走（-100金币），护盾也受到了损伤（-10）。',
        },
      },
      {
        id: 'negotiate',
        label: '谈判贿赂',
        description: '花钱消灾',
        result: {
          credits: -200,
          message: '你支付了 200 金币的"过路费"，海盗放你离开了。',
        },
      },
    ],
    weight: {
      baseWeight: 6,
      category: 'danger',
      planetAffinity: 'any',
      dangerZoneBoost: 2.0,
    },
  },
  {
    id: 'ancient-ruins',
    title: '远古遗迹',
    description: '扫描仪探测到附近有一座远古文明的遗迹，里面可能藏有宝藏...',
    icon: '🏛️',
    choices: [
      {
        id: 'explore-deep',
        label: '深入探索',
        description: '进入遗迹深处，风险更高但回报更大',
        result: {
          credits: 1200,
          shield: -20,
          message: '你在遗迹深处发现了大量远古珍宝（+1200金币），但触发了古老的防御机制（-20护盾）。',
        },
      },
      {
        id: 'surface-scavenge',
        label: '表层搜寻',
        description: '在遗迹外围搜索，较为安全',
        result: {
          credits: 300,
          message: '你在遗迹外围找到了一些有价值的文物，获得了 300 金币。',
        },
      },
      {
        id: 'leave-ruins',
        label: '离开',
        description: '不冒险，继续航行',
        result: {
          message: '你决定不打扰这些古老的遗迹，继续前行。',
        },
      },
    ],
    weight: {
      baseWeight: 4,
      category: 'exploration',
      planetAffinity: 'any',
      dangerZoneBoost: 0.5,
    },
  },
];

const calculateEventWeight = (event: GameEvent, context: EventContext): number => {
  let weight = event.weight.baseWeight;

  if (event.weight.planetAffinity !== 'any' && event.weight.planetAffinity === context.currentPlanetType) {
    weight *= 1.8;
  }

  if (context.isDangerZone) {
    weight *= 1 + event.weight.dangerZoneBoost;
  }

  if (event.weight.category === 'danger' && context.piratesDefeated >= 5) {
    weight *= 1.2;
  }

  if (event.weight.category === 'trade' && context.tradesCompleted >= 10) {
    weight *= 1.3;
  }

  if (event.weight.category === 'exploration' && context.distanceTraveled >= 2) {
    weight *= 1.25;
  }

  return Math.max(0.5, weight);
};

export const getWeightedRandomEvent = (context: EventContext): GameEvent => {
  const weightedEvents = EVENTS.map((event) => ({
    event,
    weight: calculateEventWeight(event, context),
  }));

  const totalWeight = weightedEvents.reduce((sum, we) => sum + we.weight, 0);
  let random = Math.random() * totalWeight;

  for (const we of weightedEvents) {
    random -= we.weight;
    if (random <= 0) {
      return we.event;
    }
  }

  return weightedEvents[weightedEvents.length - 1].event;
};

export const getRandomEvent = (): GameEvent => {
  return EVENTS[Math.floor(Math.random() * EVENTS.length)];
};

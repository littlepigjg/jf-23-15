import { describe, it, expect, vi } from 'vitest';
import {
  calculateEventChance,
  calculateEventWeight,
  getWeightedRandomEvent,
  rollWeightedEvent,
  DANGER_ZONE_EVENT_CHANCE_BOOST,
} from '../src/utils/eventEngine';
import { EVENTS } from '../src/data/events';
import type { GameEvent, EventContext } from '../src/types/game';

const defaultContext: EventContext = {
  currentPlanetType: 'home',
  isDangerZone: false,
  piratesDefeated: 0,
  tradesCompleted: 0,
  distanceTraveled: 0,
};

const dangerContext: EventContext = {
  ...defaultContext,
  isDangerZone: true,
};

function makeEvent(overrides: Partial<GameEvent> = {}): GameEvent {
  return {
    id: 'test-event',
    type: 'normal',
    title: 'Test',
    description: 'Test event',
    icon: '⚡',
    choices: [],
    weight: {
      baseWeight: 10,
      category: 'danger',
      planetAffinity: 'any',
      dangerZoneBoost: 1.0,
    },
    ...overrides,
  };
}

describe('calculateEventChance', () => {
  it('普通区域短距离时触发概率较低', () => {
    const chance = calculateEventChance(0.2, false);
    expect(chance).toBeCloseTo(0.28, 2);
  });

  it('普通区域中等距离时触发概率适中', () => {
    const chance = calculateEventChance(0.4, false);
    expect(chance).toBeCloseTo(0.34, 2);
  });

  it('危险区域触发概率明显高于普通区域', () => {
    const normalChance = calculateEventChance(0.5, false);
    const dangerChance = calculateEventChance(0.5, true);
    expect(dangerChance - normalChance).toBe(DANGER_ZONE_EVENT_CHANCE_BOOST);
  });

  it('危险区域短距离时触发概率约为 72%', () => {
    const chance = calculateEventChance(0.5, true);
    expect(chance).toBeCloseTo(0.72, 2);
  });

  it('危险区域远距离时触发概率约为 78%', () => {
    const chance = calculateEventChance(0.7, true);
    expect(chance).toBeCloseTo(0.78, 2);
  });

  it('危险区域概率不超过上限 85%', () => {
    const chance = calculateEventChance(1.5, true);
    expect(chance).toBeLessThanOrEqual(0.85);
  });

  it('从普通区域边缘到危险区域的概率提升至少 35 个百分点', () => {
    const normalEdge = calculateEventChance(0.4, false);
    const dangerStart = calculateEventChance(0.5, true);
    expect(dangerStart - normalEdge).toBeGreaterThanOrEqual(0.35);
  });
});

describe('calculateEventWeight', () => {
  it('基础权重为 baseWeight', () => {
    const event = makeEvent();
    const weight = calculateEventWeight(event, defaultContext);
    expect(weight).toBe(10);
  });

  it('星球亲和性匹配时权重提升 1.8 倍', () => {
    const event = makeEvent({
      weight: { baseWeight: 10, category: 'danger', planetAffinity: 'resource', dangerZoneBoost: 0 },
    });
    const resourceContext: EventContext = { ...defaultContext, currentPlanetType: 'resource' };
    const weight = calculateEventWeight(event, resourceContext);
    expect(weight).toBeCloseTo(18, 2);
  });

  it('星球亲和性不匹配时权重不变', () => {
    const event = makeEvent({
      weight: { baseWeight: 10, category: 'danger', planetAffinity: 'resource', dangerZoneBoost: 0 },
    });
    const weight = calculateEventWeight(event, defaultContext);
    expect(weight).toBe(10);
  });

  it('危险区域对 dangerZoneBoost=2.0 的事件权重翻 3 倍', () => {
    const event = makeEvent({
      weight: { baseWeight: 6, category: 'danger', planetAffinity: 'any', dangerZoneBoost: 2.0 },
    });
    const weight = calculateEventWeight(event, dangerContext);
    expect(weight).toBeCloseTo(18, 2);
  });

  it('击败海盗 >=5 时危险类事件额外 1.2 倍', () => {
    const event = makeEvent({
      weight: { baseWeight: 10, category: 'danger', planetAffinity: 'any', dangerZoneBoost: 0 },
    });
    const context: EventContext = { ...defaultContext, piratesDefeated: 5 };
    const weight = calculateEventWeight(event, context);
    expect(weight).toBeCloseTo(12, 2);
  });

  it('完成交易 >=10 时贸易类事件额外 1.3 倍', () => {
    const event = makeEvent({
      weight: { baseWeight: 10, category: 'trade', planetAffinity: 'any', dangerZoneBoost: 0 },
    });
    const context: EventContext = { ...defaultContext, tradesCompleted: 10 };
    const weight = calculateEventWeight(event, context);
    expect(weight).toBeCloseTo(13, 2);
  });

  it('旅行距离 >=2 时探索类事件额外 1.25 倍', () => {
    const event = makeEvent({
      weight: { baseWeight: 10, category: 'exploration', planetAffinity: 'any', dangerZoneBoost: 0 },
    });
    const context: EventContext = { ...defaultContext, distanceTraveled: 2 };
    const weight = calculateEventWeight(event, context);
    expect(weight).toBeCloseTo(12.5, 2);
  });

  it('权重不低于最小值 0.5', () => {
    const event = makeEvent({
      weight: { baseWeight: 0.1, category: 'danger', planetAffinity: 'any', dangerZoneBoost: 0 },
    });
    const weight = calculateEventWeight(event, defaultContext);
    expect(weight).toBeGreaterThanOrEqual(0.5);
  });

  it('多个加成叠加时权重正确计算', () => {
    const event = makeEvent({
      weight: { baseWeight: 6, category: 'danger', planetAffinity: 'resource', dangerZoneBoost: 2.0 },
    });
    const context: EventContext = {
      currentPlanetType: 'resource',
      isDangerZone: true,
      piratesDefeated: 5,
      tradesCompleted: 0,
      distanceTraveled: 0,
    };
    const weight = calculateEventWeight(event, context);
    expect(weight).toBeCloseTo(6 * 1.8 * 3.0 * 1.2, 2);
  });
});

describe('getWeightedRandomEvent', () => {
  it('单一事件必定返回该事件', () => {
    const event = makeEvent();
    const result = getWeightedRandomEvent([event], defaultContext);
    expect(result.id).toBe('test-event');
  });

  it('海盗伏击在危险区域被选中的概率显著高于普通区域', () => {
    const iterations = 10000;
    let normalPirateCount = 0;
    let dangerPirateCount = 0;

    for (let i = 0; i < iterations; i++) {
      const normalResult = getWeightedRandomEvent(EVENTS, defaultContext);
      if (normalResult.id === 'pirate-ambush') normalPirateCount++;

      const dangerResult = getWeightedRandomEvent(EVENTS, dangerContext);
      if (dangerResult.id === 'pirate-ambush') dangerPirateCount++;
    }

    expect(dangerPirateCount).toBeGreaterThan(normalPirateCount * 1.3);
  });

  it('资源星球附近矿难事故和小行星带出现更多', () => {
    const iterations = 10000;
    const resourceContext: EventContext = { ...defaultContext, currentPlanetType: 'resource' };
    let resourceEventCount = 0;
    let normalEventCount = 0;

    for (let i = 0; i < iterations; i++) {
      const resourceResult = getWeightedRandomEvent(EVENTS, resourceContext);
      if (resourceResult.weight.planetAffinity === 'resource') resourceEventCount++;

      const normalResult = getWeightedRandomEvent(EVENTS, defaultContext);
      if (normalResult.weight.planetAffinity === 'resource') normalEventCount++;
    }

    expect(resourceEventCount).toBeGreaterThan(normalEventCount);
  });
});

describe('rollWeightedEvent', () => {
  it('eventChance=0 时永远不触发事件', () => {
    const event = makeEvent();
    const result = rollWeightedEvent([event], defaultContext, 0);
    expect(result).toBeNull();
  });

  it('eventChance=1 时永远触发事件', () => {
    const event = makeEvent();
    const result = rollWeightedEvent([event], defaultContext, 1);
    expect(result).not.toBeNull();
    expect(result!.id).toBe('test-event');
  });

  it('危险区域触发事件的整体概率明显高于普通区域', () => {
    const iterations = 10000;
    const normalChance = 0.34;
    const dangerChance = calculateEventChance(0.5, true);

    let normalTriggered = 0;
    let dangerTriggered = 0;

    for (let i = 0; i < iterations; i++) {
      const normalResult = rollWeightedEvent(EVENTS, defaultContext, normalChance);
      if (normalResult !== null) normalTriggered++;

      const dangerResult = rollWeightedEvent(EVENTS, dangerContext, dangerChance);
      if (dangerResult !== null) dangerTriggered++;
    }

    const normalRate = normalTriggered / iterations;
    const dangerRate = dangerTriggered / iterations;

    expect(dangerRate).toBeGreaterThan(normalRate * 1.5);
  });
});

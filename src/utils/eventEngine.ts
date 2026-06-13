import type { GameEvent, EventContext } from '../types/game';

export const DANGER_ZONE_EVENT_CHANCE_BOOST = 0.35;

export const calculateEventChance = (
  dist: number,
  isDangerZone: boolean
): number => {
  const baseEventChance = 0.22;
  let eventChance = baseEventChance + dist * 0.3;

  if (isDangerZone) {
    eventChance += DANGER_ZONE_EVENT_CHANCE_BOOST;
  }

  return Math.min(0.85, eventChance);
};

export const calculateEventWeight = (event: GameEvent, context: EventContext): number => {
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

export const getWeightedRandomEvent = (
  events: GameEvent[],
  context: EventContext
): GameEvent => {
  const weightedEvents = events.map((event) => ({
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

export const rollWeightedEvent = (
  events: GameEvent[],
  context: EventContext,
  eventChance: number
): GameEvent | null => {
  if (Math.random() >= eventChance) {
    return null;
  }
  return getWeightedRandomEvent(events, context);
};

import { PLANETS, getPlanet, getDistance } from '../data/planets';
import type { PlanetType } from '../types/game';

export type TravelEventType = 'none' | 'pirates' | 'event';

export interface TravelResult {
  eventType: TravelEventType;
  pirateDifficulty?: number;
  distance: number;
  fromPlanetType: PlanetType;
  toPlanetType: PlanetType;
  isDangerZone: boolean;
}

export const calculateTravelDuration = (fromId: string, toId: string): number => {
  const from = getPlanet(fromId);
  const to = getPlanet(toId);
  if (!from || !to) return 3000;
  const dist = getDistance(from, to);
  return 2500 + dist * 6000;
};

export const isDangerZone = (fromId: string, toId: string): boolean => {
  const from = getPlanet(fromId);
  const to = getPlanet(toId);
  if (!from || !to) return false;
  const dist = getDistance(from, to);
  return dist > 0.4;
};

export const rollTravelEvent = (fromId: string, toId: string): TravelResult => {
  const from = getPlanet(fromId);
  const to = getPlanet(toId);
  if (!from || !to) {
    return {
      eventType: 'none',
      distance: 0.5,
      fromPlanetType: 'home',
      toPlanetType: 'home',
      isDangerZone: false,
    };
  }

  const dist = getDistance(from, to);
  const dangerZone = dist > 0.4;
  const pirateChance = 0.1 + dist * 0.45;
  const eventChance = 0.12;

  const roll = Math.random();
  const cumulativePirate = pirateChance;
  const cumulativeEvent = pirateChance + eventChance;

  if (roll < cumulativePirate) {
    const difficulty = Math.ceil(1 + dist * 4);
    return {
      eventType: 'pirates',
      pirateDifficulty: difficulty,
      distance: dist,
      fromPlanetType: from.type,
      toPlanetType: to.type,
      isDangerZone: dangerZone,
    };
  } else if (roll < cumulativeEvent) {
    return {
      eventType: 'event',
      distance: dist,
      fromPlanetType: from.type,
      toPlanetType: to.type,
      isDangerZone: dangerZone,
    };
  }

  return {
    eventType: 'none',
    distance: dist,
    fromPlanetType: from.type,
    toPlanetType: to.type,
    isDangerZone: dangerZone,
  };
};

export const getReachablePlanets = (currentId: string): string[] => {
  return PLANETS.filter((p) => p.id !== currentId).map((p) => p.id);
};

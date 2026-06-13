import { PLANETS, getPlanet, getDistance } from '../data/planets';
import { EVENTS } from '../data/events';
import { rollWeightedEvent } from './eventEngine';
import type { PlanetType, EventContext, GameEvent } from '../types/game';

export type TravelEventType = 'none' | 'event';

export interface TravelResult {
  eventType: TravelEventType;
  event: GameEvent | null;
  distance: number;
  fromPlanetType: PlanetType;
  toPlanetType: PlanetType;
  isDangerZone: boolean;
  eventContext: EventContext;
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

export const buildEventContext = (
  fromId: string,
  toId: string,
  piratesDefeated: number,
  tradesCompleted: number,
  distanceTraveled: number
): EventContext => {
  const to = getPlanet(toId);
  const dangerZone = isDangerZone(fromId, toId);

  return {
    currentPlanetType: to?.type ?? 'home',
    isDangerZone: dangerZone,
    piratesDefeated,
    tradesCompleted,
    distanceTraveled,
  };
};

export const rollTravelEvent = (
  fromId: string,
  toId: string,
  piratesDefeated: number,
  tradesCompleted: number,
  distanceTraveled: number
): TravelResult => {
  const from = getPlanet(fromId);
  const to = getPlanet(toId);

  const dist = from && to ? getDistance(from, to) : 0.5;
  const dangerZone = dist > 0.4;

  const eventContext = buildEventContext(fromId, toId, piratesDefeated, tradesCompleted, distanceTraveled);

  const baseEventChance = 0.22;
  const eventChance = Math.min(0.5, baseEventChance + dist * 0.3);

  const event = rollWeightedEvent(EVENTS, eventContext, eventChance);

  if (!event) {
    return {
      eventType: 'none',
      event: null,
      distance: dist,
      fromPlanetType: from?.type ?? 'home',
      toPlanetType: to?.type ?? 'home',
      isDangerZone: dangerZone,
      eventContext,
    };
  }

  return {
    eventType: 'event',
    event,
    distance: dist,
    fromPlanetType: from?.type ?? 'home',
    toPlanetType: to?.type ?? 'home',
    isDangerZone: dangerZone,
    eventContext,
  };
};

export const getReachablePlanets = (currentId: string): string[] => {
  return PLANETS.filter((p) => p.id !== currentId).map((p) => p.id);
};

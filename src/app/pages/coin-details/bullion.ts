import { Metal } from '../../core/models';

export function hasNbpValuation(metal: Metal): boolean {
  return metal === 'AU';
}

export function metalValue(fineMetalG: number, pricePerGram: number): number {
  return Math.round(fineMetalG * pricePerGram * 100) / 100;
}

export function collectorPremium(price: number, value: number): number {
  return Math.round((price - value) * 100) / 100;
}

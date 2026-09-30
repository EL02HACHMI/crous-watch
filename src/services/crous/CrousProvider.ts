import type { CrousProvider, HousingProvider } from './types.ts';
import { MockCrousProvider } from './MockCrousProvider.ts';
import { RealCrousProvider } from './RealCrousProvider.ts';

let providerInstance: CrousProvider | null = null;

export function getCrousProvider(): CrousProvider {
  if (providerInstance) return providerInstance;

  const configuredProvider = (process.env.CROUS_PROVIDER || 'real').toLowerCase();

  if (configuredProvider === 'mock') {
    providerInstance = new MockCrousProvider();
    return providerInstance;
  }

  providerInstance = new RealCrousProvider();
  return providerInstance;
}

export function getHousingProviders(): HousingProvider[] {
  return [getCrousProvider()];
}

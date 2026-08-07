import type { ModelCapability, RegistryEntry } from '@aria/contracts';
import { modelRegistry } from '../config/ModelRegistry.js';
import { ProviderHealthManager } from '../health/ProviderHealthManager.js';
import { routingPolicy } from './RoutingPolicy.js';

export interface RouteTarget {
  readonly providerName: string;
  readonly modelName: string;
  readonly score: number;
}

export class ModelRouter {
  private readonly healthManagers = new Map<string, ProviderHealthManager>();

  constructor(providers: readonly string[]) {
    for (const name of providers) {
      this.healthManagers.set(name, new ProviderHealthManager(name));
    }
  }

  /**
   * Automatically routes the best candidate model based on task context and dynamic scoring.
   */
  public selectBestRoute(
    format: string,
    requiredCapabilities: readonly ModelCapability[] = [],
    timestamp = Date.now(),
  ): RouteTarget | undefined {
    const taskType = routingPolicy.resolveTaskType(format);
    const order = routingPolicy.getFallbackOrder(taskType);
    const capabilities = requiredCapabilities.length > 0
      ? requiredCapabilities
      : routingPolicy.getRequiredCapabilities(taskType);

    const entries = modelRegistry.getEntries();
    const candidates: RouteTarget[] = [];

    for (const entry of entries) {
      // 1. Check fallback order list inclusion
      if (!order.includes(entry.provider)) continue;

      // 2. Check capabilities match requirement
      const hasCaps = capabilities.every((cap) => entry.capabilities.includes(cap));
      if (!hasCaps) continue;

      // 3. Compute score: Priority + Health Score + Latency Score
      const hm = this.healthManagers.get(entry.provider);
      const healthSummary = hm ? hm.getSummary(timestamp) : undefined;
      
      const healthScore = healthSummary ? healthSummary.healthScore : 100;
      const averageLatency = healthSummary ? healthSummary.averageLatencyMs : 0;
      const latencyScore = averageLatency > 0 ? Math.max(0, 100 - averageLatency / 20) : 100;

      const score = entry.priority * 10 + healthScore + latencyScore;

      // Skip dead providers (which have health score -1000)
      if (healthScore <= -1000) continue;

      candidates.push({
        providerName: entry.provider,
        modelName: entry.model,
        score,
      });
    }

    // Sort by score descending, then fallback order index ascending
    candidates.sort((a, b) => {
      if (b.score !== a.score) {
        return b.score - a.score;
      }
      return order.indexOf(a.providerName) - order.indexOf(b.providerName);
    });

    return candidates[0];
  }

  public getHealthManager(provider: string): ProviderHealthManager | undefined {
    return this.healthManagers.get(provider);
  }
}

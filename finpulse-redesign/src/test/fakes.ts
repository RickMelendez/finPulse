import { sampleRepository } from "../services/sampleRepository";
import type { FinanceRepository } from "../services/types";

export const repositoryWith = (overrides: Partial<FinanceRepository>): FinanceRepository => ({
  ...sampleRepository,
  ...overrides,
});

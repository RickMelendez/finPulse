import { createContext, useContext, type ReactNode } from "react";
import { createScriptedAssistant } from "./assistant";
import { sampleRepository } from "./sampleRepository";
import type { AssistantService, FinanceRepository, Services } from "./types";

const defaultServices: Services = {
  repository: sampleRepository,
  assistant: createScriptedAssistant(),
};

const ServicesContext = createContext<Services>(defaultServices);

export function ServicesProvider({ children, services }: { children: ReactNode; services: Partial<Services> }) {
  return (
    <ServicesContext.Provider value={{ ...defaultServices, ...services }}>{children}</ServicesContext.Provider>
  );
}

export const useRepository = (): FinanceRepository => useContext(ServicesContext).repository;
export const useAssistant = (): AssistantService => useContext(ServicesContext).assistant;

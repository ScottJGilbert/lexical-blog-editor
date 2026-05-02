import React, { createContext, useContext } from "react";
import type { ViewerComponentOverrides } from "../types/ComponentTypes";
import { defaultComponents } from "../components";

type ComponentContextType = ViewerComponentOverrides | undefined;

const ComponentContext = createContext<ComponentContextType>(undefined);

export interface ComponentProviderProps {
  children: React.ReactNode;
  components?: ViewerComponentOverrides;
}

export const ComponentProvider: React.FC<ComponentProviderProps> = ({
  children,
  components,
}) => (
  <ComponentContext.Provider value={components}>
    {children}
  </ComponentContext.Provider>
);

export const useComponentContext = (): ViewerComponentOverrides => {
  const context = useContext(ComponentContext);
  return context || {};
};

export const getComponent = <K extends keyof ViewerComponentOverrides>(
  componentName: K,
  instanceComponents?: ViewerComponentOverrides,
  contextComponents?: ViewerComponentOverrides,
): React.ComponentType<any> => {
  // Resolution order: instance props > context > defaults
  if (instanceComponents?.[componentName]) {
    return instanceComponents[componentName]!;
  }
  if (contextComponents?.[componentName]) {
    return contextComponents[componentName]!;
  }
  return defaultComponents[componentName];
};

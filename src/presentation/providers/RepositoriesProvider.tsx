import type { ReactNode } from "react";
import { type Repositories, RepositoriesContext } from "./RepositoriesContext";

interface RepositoriesProviderProps {
  repositories: Repositories;
  children: ReactNode;
}

export function RepositoriesProvider({ repositories, children }: RepositoriesProviderProps) {
  return <RepositoriesContext value={repositories}>{children}</RepositoriesContext>;
}

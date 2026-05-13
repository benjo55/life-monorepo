// src/hooks/useStableFields.ts
import { useMemo } from "react";

/**
 * Permet de générer un tableau de fields stables à partir d’un générateur.
 * Empêche les rerenders et sauts de curseur.
 */
export function useStableFields<TForm>(
  entityForm: TForm,
  generator: (form: TForm) => unknown[],
  deps: unknown[] = [],
) {
  // eslint-disable-next-line react-hooks/use-memo, react-hooks/exhaustive-deps
  return useMemo(() => generator(entityForm), deps);
}

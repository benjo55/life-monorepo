// hooks/useEnrichedList.ts
import { useEffect, useState } from "react";

interface EnrichedEntity {
  [key: string]: any;
  createdDate?: Date;
  updatedDate?: Date;
}

interface UseEnrichedListOptions<T> {
  enrichKey: keyof T;
  defaultValues?: Partial<T>;
  deps?: any[];
}

export function useEnrichedList<T extends EnrichedEntity>(
  rawItems: T[] | undefined,
  options: UseEnrichedListOptions<T>
): [T[], React.Dispatch<React.SetStateAction<T[]>>] {
  const [items, setItems] = useState<T[]>([]);
  const { enrichKey, defaultValues = {}, deps = [] } = options;

  useEffect(() => {
    if (!rawItems?.length || items.length > 0) return;

    const now = new Date();

    const enrichedItems = rawItems
      .filter((item) => !!item[enrichKey])
      .map((item) => ({
        ...defaultValues,
        ...item,
        createdDate: item.createdDate ?? now,
        updatedDate: item.updatedDate ?? now,
        [enrichKey]: item[enrichKey],
      }));

    if (rawItems.some((item) => !item[enrichKey])) {
      console.warn(
        `⚠️ Certains éléments n'ont pas de ${String(enrichKey)} défini`
      );
    }

    setItems(enrichedItems);
  }, [rawItems, ...deps]);

  return [items, setItems];
}

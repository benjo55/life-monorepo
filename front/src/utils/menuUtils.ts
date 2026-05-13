import { sideBarItems } from "../pages/SideBarItems";

export const getMegaMenuColumns = () => {
  const grouped = sideBarItems.reduce(
    (acc, item) => {
      if (!acc[item.category]) {
        acc[item.category] = [];
      }
      acc[item.category].push({
        label: item.label,
        href: item.route,
        icon: item.icon, // <-- ajoute l'icône ici
        color: item.color, // <-- et éventuellement la couleur si tu veux
      });
      return acc;
    },
    {} as Record<
      string,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      { label: string; href: string; icon: any; color: string }[]
    >,
  );

  return Object.entries(grouped).map(([title, items]) => ({
    title,
    items,
  }));
};

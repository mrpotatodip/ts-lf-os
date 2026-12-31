export const moveItem = <Item>(items: Item[], from: number, to: number) => {
  if (to < 0 || to >= items.length || from === to) return items;
  const rest = items.toSpliced(from, 1);
  return rest.toSpliced(to, 0, ...items.slice(from, from + 1));
};

export const countDown = (endsAt: number, now: number) => {
  const seconds = Math.floor((endsAt - now) / 1_000);
  if (seconds <= 0) return null;
  return [
    ["D", Math.floor(seconds / 86_400)],
    ["H", Math.floor(seconds / 3_600) % 24],
    ["M", Math.floor(seconds / 60) % 60],
    ["S", seconds % 60],
  ] as const;
};

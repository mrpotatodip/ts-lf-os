export const analyticsScripts = (ids: readonly string[]) => {
  const [first] = ids;
  if (!first) return [];
  const configure = ids.map((id) => `gtag("config",${JSON.stringify(id)});`).join("");
  return [
    { src: `https://www.googletagmanager.com/gtag/js?id=${first}`, async: true },
    {
      children: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag("js",new Date());${configure}`,
    },
  ];
};

export const formBody = (form: FormData) => Object.fromEntries([...form].map(([name, value]) => [name, String(value)]));

export const previewUrl = (websiteUrl: string, username: string) => new URL(`/${username}?preview`, websiteUrl).href;

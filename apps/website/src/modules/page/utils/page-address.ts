const SITE = "https://lynkfire.com";

const TWEET_TEXT = "Check out my @lynkfire page. It is awesomeness!";

export const siteAddress = (path: string) => new URL(path, SITE).href;

export const pageAddress = (username: string) => siteAddress(`/${username}`);

export const tweetAddress = (username: string) =>
  `https://twitter.com/intent/tweet?${new URLSearchParams({ url: pageAddress(username), text: TWEET_TEXT })}`;

export const LINK_ACTIONS = ["settings", "graphics", "graphics-multi", "delete", "delete-multi"] as const;

export type LinkAction = (typeof LINK_ACTIONS)[number];

export const isLinkAction = (value: string): value is LinkAction => LINK_ACTIONS.some((action) => action === value);

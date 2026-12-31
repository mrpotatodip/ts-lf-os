import { formBody } from "./form-body";

const FONT_SLOTS = new Map([
  ["fontName", "name"],
  ["fontAbout", "about"],
  ["fontLink", "link"],
]);

export const designBody = (section: string, form: FormData) => {
  const slot = FONT_SLOTS.get(section);
  return slot ? { fonts: { [slot]: formBody(form) } } : formBody(form);
};

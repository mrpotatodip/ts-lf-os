import { FontFamilySchema, FontStyleSchema, FontWeightSchema, type PageFont } from "@repo/contracts";

type EditorFontFieldsProps = { font: PageFont };

const FAMILIES = {
  "font-OpenSans": "OpenSans",
  "font-Profile_Playfair": "Playfair Display",
  "font-Profile_SpaceMono": "Space Mono",
  "font-Profile_Montserrat": "Montserrat",
  "font-Profile_Silkscreen": "Silkscreen (non-italic)",
};

const WEIGHTS = { "font-normal": "Weight Normal", "font-bold": "Weight Bold" };

const STYLES = { "not-italic": "Style Normal", italic: "Style Italic" };

export function EditorFontFields({ font }: EditorFontFieldsProps) {
  const choices = [
    { name: "family", label: "Font Family", chosen: font.family, values: FontFamilySchema.options, labels: FAMILIES },
    { name: "weight", label: "Font Weight", chosen: font.weight, values: FontWeightSchema.options, labels: WEIGHTS },
    { name: "style", label: "Font Style", chosen: font.style, values: FontStyleSchema.options, labels: STYLES },
  ];

  return choices.map(({ name, label, chosen, values, labels }) => (
    <label key={name}>
      {label}
      <select name={name} defaultValue={chosen}>
        <option value="">App Default</option>
        {values.map((value) => (
          <option key={value} value={value}>
            {new Map(Object.entries(labels)).get(value)}
          </option>
        ))}
      </select>
    </label>
  ));
}

import { useState } from "react";

type EditorColorFieldProps = { label: string; name: string; initial: string };

const SWATCHES = [
  "#f44336",
  "#e91e63",
  "#9c27b0",
  "#673ab7",
  "#3f51b5",
  "#2196f3",
  "#03a9f4",
  "#00bcd4",
  "#009688",
  "#4caf50",
  "#8bc34a",
  "#cddc39",
];

export function EditorColorField({ label, name, initial }: EditorColorFieldProps) {
  const [color, setColor] = useState(initial);

  return (
    <fieldset>
      <label>
        {label}
        <input name={name} value={color} placeholder="Default" onChange={(event) => setColor(event.target.value)} />
      </label>
      <div className="mt-1 flex flex-wrap gap-1">
        {SWATCHES.map((swatch) => (
          <button
            key={swatch}
            type="button"
            className="h-5 w-5 cursor-pointer rounded"
            aria-label={`${label} ${swatch}`}
            style={{ backgroundColor: swatch }}
            onClick={() => setColor(swatch)}
          />
        ))}
      </div>
    </fieldset>
  );
}

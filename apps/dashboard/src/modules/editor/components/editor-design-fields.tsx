import { DESIGN_MAX_LENGTHS, type PageDesign } from "@repo/contracts";

import { EditorColorField } from "./editor-color-field";
import { EditorFontFields } from "./editor-font-fields";

export type DesignSection =
  | "display"
  | "about"
  | "styling"
  | "screen"
  | "theme"
  | "mallow"
  | "drip"
  | "meta"
  | "fontName"
  | "fontAbout"
  | "fontLink"
  | "analytics";

type EditorDesignFieldsProps = { section: DesignSection; design: PageDesign };

type CreatorFieldsProps = { username: [string, string]; wallet: [string, string] };

function CreatorFields({ username, wallet }: CreatorFieldsProps) {
  return (
    <>
      <label>
        Username
        <input name={username[0]} defaultValue={username[1]} maxLength={DESIGN_MAX_LENGTHS.creator} />
      </label>
      <label>
        Creator wallet address
        <input name={wallet[0]} defaultValue={wallet[1]} maxLength={DESIGN_MAX_LENGTHS.creator} />
      </label>
    </>
  );
}

export function EditorDesignFields({ section, design }: EditorDesignFieldsProps) {
  switch (section) {
    case "display":
      return (
        <label>
          Name
          <input
            name="displayName"
            defaultValue={design.displayName}
            maxLength={DESIGN_MAX_LENGTHS.displayName}
            required
          />
        </label>
      );
    case "about":
      return (
        <>
          <label>
            About
            <textarea name="about" defaultValue={design.about} maxLength={DESIGN_MAX_LENGTHS.about} rows={6} />
          </label>
          <label>
            Tags
            <input name="tags" defaultValue={design.tags} maxLength={DESIGN_MAX_LENGTHS.tags} />
          </label>
          <p>Please separate tags by commas</p>
        </>
      );
    case "styling":
      return <EditorColorField label="Background Colour" name="backgroundColor" initial={design.backgroundColor} />;
    case "screen":
      return (
        <label>
          Screen
          <select name="screen" defaultValue={design.screen}>
            <option value="live">Default</option>
            <option value="preview">Small</option>
          </select>
        </label>
      );
    case "theme":
      return (
        <label>
          Theme
          <select name="theme" defaultValue={design.theme}>
            <option value="dark">Dark</option>
            <option value="light">Light</option>
          </select>
        </label>
      );
    case "mallow":
      return (
        <CreatorFields
          username={["mallowUsername", design.mallowUsername]}
          wallet={["mallowWallet", design.mallowWallet]}
        />
      );
    case "drip":
      return (
        <CreatorFields username={["dripUsername", design.dripUsername]} wallet={["dripWallet", design.dripWallet]} />
      );
    case "meta":
      return (
        <>
          <label>
            Title
            <input name="metaTitle" defaultValue={design.metaTitle} maxLength={DESIGN_MAX_LENGTHS.metaTitle} />
          </label>
          <label>
            Description
            <input
              name="metaDescription"
              defaultValue={design.metaDescription}
              maxLength={DESIGN_MAX_LENGTHS.metaDescription}
            />
          </label>
        </>
      );
    case "fontName":
      return <EditorFontFields font={design.fonts.name} />;
    case "fontAbout":
      return <EditorFontFields font={design.fonts.about} />;
    case "fontLink":
      return <EditorFontFields font={design.fonts.link} />;
    case "analytics":
      return (
        <label>
          Measurement ID
          <input name="googleAnalyticsId" defaultValue={design.googleAnalyticsId} placeholder="G-XXXXXXXXXX" />
        </label>
      );
  }
}

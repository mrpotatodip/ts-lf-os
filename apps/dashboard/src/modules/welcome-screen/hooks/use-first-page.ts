import { useRouter } from "@tanstack/react-router";
import { useState } from "react";

import { createFirstPage } from "../api";

export function useFirstPage() {
  const router = useRouter();
  const [failure, setFailure] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const start = async () => {
    setIsSaving(true);
    const refused = await createFirstPage();
    setFailure(refused);
    if (!refused) await router.invalidate();
    setIsSaving(false);
  };

  return { failure, isSaving, start };
}

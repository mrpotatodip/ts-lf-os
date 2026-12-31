import { useRouter } from "@tanstack/react-router";
import { useState } from "react";

const FAILED = "Something went wrong. Please try again.";

export function useSaving() {
  const router = useRouter();
  const [failure, setFailure] = useState<string | null>(null);
  const [isSaving, setSaving] = useState(false);
  const [version, setVersion] = useState(0);

  const change = async (request: () => Promise<string | null>) => {
    setSaving(true);
    setFailure(await request().catch(() => FAILED));
    await router.invalidate();
    setVersion((current) => current + 1);
    setSaving(false);
  };

  return { failure, isSaving, version, change };
}

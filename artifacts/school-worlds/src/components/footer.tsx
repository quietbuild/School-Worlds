import { useGetSettings, getGetSettingsQueryKey } from "@workspace/api-client-react";

export function Footer() {
  const { data: settings } = useGetSettings({
    query: {
      queryKey: getGetSettingsQueryKey()
    }
  });

  if (!settings?.showCopyright) {
    return null;
  }

  return (
    <footer className="w-full py-6 text-center text-xs text-muted-foreground relative z-10 mt-auto">
      &copy; {settings.ownerName || "Vrishab Varun"}. All rights reserved.
    </footer>
  );
}

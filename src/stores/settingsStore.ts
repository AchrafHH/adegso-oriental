import { useDbStore } from "@/stores/dbStore";

export function useSettingsStore<T>(selector: (state: ReturnType<typeof useDbStore.getState>["settings"] & {
  setWhatsAppPhone: (phone: string) => void;
}) => T) {
  return useDbStore((state) =>
    selector({
      ...state.settings,
      setWhatsAppPhone: (phone: string) => {
        const normalized = phone.replace(/\D/g, "");
        state.updateSettings({
          whatsappPhone: normalized,
          whatsappUrl: `https://wa.me/${normalized}`,
        });
      },
    }),
  );
}

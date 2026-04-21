import { Toaster } from "react-hot-toast";

export function ThemedToaster() {
  return (
    <Toaster
      position="top-center"
      toastOptions={{
        className: "!bg-zinc-900 !text-zinc-100 !border !border-white/10 !shadow-lg",
        duration: 4000,
      }}
    />
  );
}

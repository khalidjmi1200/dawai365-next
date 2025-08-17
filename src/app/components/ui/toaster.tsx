// src/components/ui/toaster.tsx
"use client";

import * as ToastUI from "@/components/ui/toast";
import { useToast } from "@/components/ui/use-toast";

export function Toaster() {
  const { toasts } = useToast();

  return (
    <ToastUI.ToastProvider>
      {toasts.map(({ id, title, description, action, ...props }) => (
        <ToastUI.Toast key={id} {...props}>
          <div className="grid gap-1">
            {title && <ToastUI.ToastTitle>{title}</ToastUI.ToastTitle>}
            {description && (
              <ToastUI.ToastDescription>{description}</ToastUI.ToastDescription>
            )}
          </div>
          {action}
          <ToastUI.ToastClose />
        </ToastUI.Toast>
      ))}
      <ToastUI.ToastViewport />
    </ToastUI.ToastProvider>
  );
}

export default Toaster;

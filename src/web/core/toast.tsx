import { createContext, ReactNode, useContext, useState } from "react";

const Ctx = createContext<(message: string) => void>(() => {});
export const useToast = () => useContext(Ctx);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [message, setMessage] = useState("");
  return <Ctx.Provider value={setMessage}>{children}<p id="toast" role="status">{message}</p></Ctx.Provider>;
}

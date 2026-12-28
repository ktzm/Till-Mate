import { useEffect, useState } from "react";

// Loads data when `deps` change. Old data stays visible while a reload runs.
export function useAsync<T>(load: () => Promise<T>, deps: unknown[]) {
  const [state, setState] = useState<{ data?: T; error?: string }>({});
  const [tick, setTick] = useState(0);
  useEffect(() => {
    let live = true;
    load().then(data => live && setState({ data })).catch(e => live && setState({ error: e.message }));
    return () => { live = false; };
  }, [...deps, tick]);
  return { ...state, reload: () => setTick(t => t + 1) };
}

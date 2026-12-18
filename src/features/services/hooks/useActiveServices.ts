import { useCallback, useEffect, useState } from "react";
import { getActiveServices } from "../api/serviceApi";
import type { ServiceOption } from "../types/serviceOption";

export function useActiveServices(enabled = true) {
  const [services, setServices] = useState<ServiceOption[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const reloadServices = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      setServices(await getActiveServices());
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not load services.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (enabled) void reloadServices();
  }, [enabled, reloadServices]);

  return { services, isLoading, error, reloadServices };
}

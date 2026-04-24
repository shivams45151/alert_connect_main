import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { createAlert, fetchAlerts, verifyAlert } from "@/lib/api";

export const useAlerts = () =>
  useQuery({
    queryKey: ["alerts"],
    queryFn: fetchAlerts,
    staleTime: 30_000,
    retry: 1,
  });

export const useCreateAlert = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createAlert,
    onSuccess: () => queryClient.invalidateQueries(["alerts"]),
  });
};

export const useVerifyAlert = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: verifyAlert,
    onSuccess: () => queryClient.invalidateQueries(["alerts"]),
  });
};

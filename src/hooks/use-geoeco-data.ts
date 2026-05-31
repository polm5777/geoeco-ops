import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { geoecoService } from '@/services/geoeco.service'
import type { FieldUpdateInput, NewResearchRequestInput } from '@/shared/types/domain'

const queryKeys = {
  dashboard: ['dashboard'] as const,
  requests: ['requests'] as const,
  request: (requestId: string) => ['request', requestId] as const,
  reports: ['reports'] as const,
  users: ['users'] as const,
  crews: ['crews'] as const,
}

export function useDashboardSnapshot() {
  return useQuery({
    queryKey: queryKeys.dashboard,
    queryFn: () => geoecoService.getDashboardSnapshot(),
  })
}

export function useResearchRequests() {
  return useQuery({
    queryKey: queryKeys.requests,
    queryFn: () => geoecoService.listRequests(),
  })
}

export function useResearchRequest(requestId: string) {
  return useQuery({
    queryKey: queryKeys.request(requestId),
    queryFn: () => geoecoService.getRequestById(requestId),
  })
}

export function useReports() {
  return useQuery({
    queryKey: queryKeys.reports,
    queryFn: () => geoecoService.listReports(),
  })
}

export function useUsers() {
  return useQuery({
    queryKey: queryKeys.users,
    queryFn: () => geoecoService.listUsers(),
  })
}

export function useCrewTeams() {
  return useQuery({
    queryKey: queryKeys.crews,
    queryFn: () => geoecoService.listCrewTeams(),
  })
}

export function useCreateResearchRequest() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: NewResearchRequestInput) => geoecoService.createRequest(payload),
    onSuccess: (createdRequest) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.requests })
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard })
      queryClient.setQueryData(queryKeys.request(createdRequest.id), createdRequest)
    },
  })
}

export function useSubmitFieldUpdate() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: FieldUpdateInput) => geoecoService.submitFieldUpdate(payload),
    onSuccess: (updatedRequest) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.requests })
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard })
      queryClient.setQueryData(queryKeys.request(updatedRequest.id), updatedRequest)
    },
  })
}

export function useUploadRequestPhoto() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ requestId, file }: { requestId: string; file: File }) => geoecoService.uploadRequestPhoto(requestId, file),
    onSuccess: (updatedRequest) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.requests })
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard })
      queryClient.setQueryData(queryKeys.request(updatedRequest.id), updatedRequest)
    },
  })
}

export function useGenerateRequestSummary() {
  return useMutation({
    mutationFn: (requestId: string) => geoecoService.generateRequestSummary(requestId),
  })
}

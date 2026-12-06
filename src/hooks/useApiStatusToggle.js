import { useCallback, useState } from 'react'
import api from '../api/axios'
import { extractApiMessage, getApiId, isApiActive } from '../utils/apiHelpers'
import { extractErrorMessage } from '../utils/auth'

export function useApiStatusToggle({ onSuccess, onError } = {}) {
  const [togglingId, setTogglingId] = useState(null)

  const toggleStatus = useCallback(
    async (item) => {
      const apiId = getApiId(item)
      if (apiId === null || apiId === undefined) return

      const currentActive = isApiActive(item)
      const nextStatus = !currentActive
      setTogglingId(apiId)

      try {
        const response = await api.patch(`/RequestForApi/${apiId}/status`, null, {
          params: { status: nextStatus },
        })
        const message = extractApiMessage(
          response,
          `API ${nextStatus ? 'activated' : 'deactivated'} successfully.`
        )
        await onSuccess?.(message, apiId, nextStatus)
      } catch (err) {
        onError?.(extractErrorMessage(err, 'Failed to update API active status.'))
      } finally {
        setTogglingId(null)
      }
    },
    [onSuccess, onError]
  )

  return { togglingId, toggleStatus }
}

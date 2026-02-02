// src/api/certificates.api.ts

import { http } from "@services/http"
import type { CertificateVerifyResponse } from "@models/certificate"

export async function verifyCertificate(
  eventId: number,
  token: string
): Promise<CertificateVerifyResponse> {
  const res = await http.get<CertificateVerifyResponse>(
    `/api/events/event/${eventId}/certificate/verify/${token}/`
  )
  return res.data
}

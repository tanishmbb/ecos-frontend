// src/types/certificate.ts

export interface Certificate {
  id: number
  issued_at: string

  cert_token: string
  event_id: number
  event: string

  pdf_url?: string | null
}

export interface CertificateVerifyResponse {
  valid: boolean
  certificate_id: number
  event_id: number
  event: string
  user: string
  issued_at: string
  pdf_url: string | null
}

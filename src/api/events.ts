import { http } from "@services/http";

export interface TicketTokenResponse {
  qr_uuid: string;
  timestamp: number;
  signature: string;
  full_payload: string;
}

export async function fetchTicketToken(
  regId: number
): Promise<TicketTokenResponse> {
  const res = await http.get<TicketTokenResponse>(
    `/api/events/ticket/${regId}/token/`
  );
  return res.data;
}

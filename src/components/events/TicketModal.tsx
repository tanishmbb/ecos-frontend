import { useEffect, useState, useRef, useCallback } from "react";
import { QRCodeSVG } from "qrcode.react";
import { fetchTicketToken } from "@api/events";

interface TicketModalProps {
  registrationId: number;
  eventTitle: string;
  onClose: () => void;
}

export default function TicketModal({
  registrationId,
  eventTitle,
  onClose,
}: TicketModalProps) {
  const [qrPayload, setQrPayload] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>("");

  // Ref to track if component is mounted to prevent state updates after unmount
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const loadToken = useCallback(async () => {
    try {
      if (mounted.current) setLoading(true);
      const data = await fetchTicketToken(registrationId);
      if (mounted.current) {
        setQrPayload(data.full_payload); // e.g. "UUID?timestamp=...&signature=..."
        setError("");
        // TimeLeft removed
      }
    } catch (err: unknown) {
      console.error("Failed to fetch ticket token", err);
      const error = err as {
        response?: { data?: { error?: string } };
        message?: string;
      };
      const msg =
        error.response?.data?.error ||
        error.message ||
        "Failed to load ticket. Tap to retry.";
      if (mounted.current) setError(msg);
    } finally {
      if (mounted.current) setLoading(false);
    }
  }, [registrationId]);

  // Initial Load
  useEffect(() => {
    loadToken();
  }, [loadToken]);

  // Static QR: No auto-refresh

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-4 animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="bg-gray-900 border border-white/10 p-8 rounded-3xl max-w-sm w-full text-center relative shadow-2xl shadow-purple-900/20"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 h-8 w-8 flex items-center justify-center rounded-full bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition"
        >
          ✕
        </button>

        <div className="mb-6">
          <h3 className="text-xl font-bold text-white mb-1">Entry Ticket</h3>
          <p className="text-sm text-purple-400 font-medium">{eventTitle}</p>
        </div>

        <div className="bg-white p-6 rounded-2xl inline-block mb-6 relative overflow-hidden group">
          {/* Loading Overlay */}
          {loading && !qrPayload && (
            <div className="absolute inset-0 flex items-center justify-center bg-white/80 z-10">
              <div className="h-8 w-8 border-4 border-purple-600 border-t-transparent rounded-full animate-spin" />
            </div>
          )}

          {/* Error State */}
          {error ? (
            <div
              onClick={loadToken}
              className="h-48 w-48 flex flex-col items-center justify-center text-red-500 cursor-pointer"
            >
              <span className="text-3xl mb-2">⚠️</span>
              <span className="text-xs font-bold text-center">{error}</span>
            </div>
          ) : (
            <QRCodeSVG
              value={qrPayload}
              size={200}
              level="H"
              includeMargin={false}
            />
          )}

          {/* Security Hologram Effect (Subtle) */}
          <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-purple-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
        </div>

        <div className="flex items-center gap-2 text-xs font-mono text-gray-500 bg-black/20 px-3 py-1 rounded-full">
          <div
            className={`h-2 w-2 rounded-full ${
              error ? "bg-red-500" : "bg-green-500"
            }`}
          />
          {loading && qrPayload ? "Loading..." : "Static Ticket"}
        </div>

        <p className="text-xs text-gray-600">This QR code is unique to you.</p>

        <p className="mt-6 text-xs text-gray-600 max-w-50 mx-auto">
          Show this QR code to the event organizer at the entrance.
        </p>
      </div>
    </div>
  );
}

// src/components/organizer/ScanAttendance.tsx
// Enhanced with scan result callback and better feedback

import { useEffect, useRef, useState } from "react";
import { Html5Qrcode, Html5QrcodeSupportedFormats } from "html5-qrcode";
import {
  scanAttendanceApi,
  type ScanAttendanceResponse,
} from "@api/events.api";

interface ScanAttendanceProps {
  eventId: number | null;
  onScanResult?: (result: ScanAttendanceResponse | null) => void;
}

type ScanState =
  | { type: "idle" }
  | { type: "processing" }
  | { type: "success"; data: ScanAttendanceResponse }
  | {
      type: "error";
      message: string;
      code?: "invalid" | "duplicate" | "expired" | "unauthorized";
    };

export default function ScanAttendance({
  eventId,
  onScanResult,
}: ScanAttendanceProps) {
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const isRunningRef = useRef(false);

  const [lastScanned, setLastScanned] = useState<string | null>(null);
  const [scanState, setScanState] = useState<ScanState>({ type: "idle" });
  const [isScanning, setIsScanning] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (scannerRef.current && isRunningRef.current) {
        scannerRef.current.stop().catch(console.error);
        isRunningRef.current = false;
      }
    };
  }, []);

  useEffect(() => {
    if (!lastScanned) return;
    const timer = setTimeout(() => setLastScanned(null), 3000);
    return () => clearTimeout(timer);
  }, [lastScanned]);

  const parseErrorCode = (
    msg: string,
  ): Extract<ScanState, { type: "error" }> => {
    const lowerMsg = msg.toLowerCase();
    if (lowerMsg.includes("invalid qr") || lowerMsg.includes("not found")) {
      return { type: "error", message: msg, code: "invalid" };
    }
    if (lowerMsg.includes("already")) {
      return { type: "error", message: msg, code: "duplicate" };
    }
    if (lowerMsg.includes("expired")) {
      return { type: "error", message: msg, code: "expired" };
    }
    if (lowerMsg.includes("unauthorized") || lowerMsg.includes("not allowed")) {
      return { type: "error", message: msg, code: "unauthorized" };
    }
    return { type: "error", message: msg };
  };

  const startScan = async () => {
    if (!eventId) {
      setScanState({
        type: "error",
        message: "Please select an event first.",
      });
      return;
    }

    setCameraError(null);
    setScanState({ type: "idle" });

    if (!scannerRef.current) {
      scannerRef.current = new Html5Qrcode("qr-reader", {
        verbose: false,
        formatsToSupport: [Html5QrcodeSupportedFormats.QR_CODE],
      });
    }

    if (isRunningRef.current) return;

    try {
      await scannerRef.current.start(
        { facingMode: "environment" },
        { fps: 10, qrbox: { width: 250, height: 250 } },
        async (decodedText) => {
          if (decodedText === lastScanned) return;

          setLastScanned(decodedText);
          setScanState({ type: "processing" });

          try {
            const res = await scanAttendanceApi(decodedText);
            setScanState({ type: "success", data: res });
            onScanResult?.(res);
          } catch (err: unknown) {
            let msg = "Invalid QR or check-in failed";

            if (err && typeof err === "object" && "response" in err) {
              const response = (
                err as {
                  response?: { data?: { error?: string } };
                }
              ).response;
              if (response?.data?.error) {
                msg = response.data.error;
              }
            }

            const errorState = parseErrorCode(msg);
            setScanState(errorState);
            onScanResult?.(null);
          }
        },
        () => {},
      );

      isRunningRef.current = true;
      setIsScanning(true);
    } catch (err) {
      console.error(err);
      setCameraError("Camera permission denied or device unsupported.");
      setIsScanning(false);
    }
  };

  const stopScan = async () => {
    if (!scannerRef.current || !isRunningRef.current) return;
    try {
      await scannerRef.current.stop();
    } catch (e) {
      console.error("Failed to stop scanner", e);
    } finally {
      isRunningRef.current = false;
      setIsScanning(false);
    }
  };

  if (!eventId) {
    return (
      <div className="p-12 text-center bg-white/5 border border-white/10 rounded-2xl border-dashed">
        <div className="text-4xl mb-4 opacity-50">📸</div>
        <p className="text-gray-400">
          Select an event from the dropdown above to start scanning.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center bg-white/5 p-4 rounded-xl border border-white/10">
        <div>
          <h2 className="text-lg font-bold text-white">Live Scanner</h2>
          <div className="text-xs text-gray-500">
            {isScanning ? (
              <span className="text-green-400">● Camera Active</span>
            ) : (
              "● Camera Idle"
            )}
          </div>
        </div>

        {isScanning ? (
          <button
            onClick={stopScan}
            className="px-4 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded-lg text-sm font-bold transition border border-red-500/30"
          >
            Stop
          </button>
        ) : (
          <button
            onClick={startScan}
            className="px-4 py-2 bg-green-500/20 hover:bg-green-500/30 text-green-400 rounded-lg text-sm font-bold transition border border-green-500/30"
          >
            Start
          </button>
        )}
      </div>

      {cameraError && (
        <div className="p-4 bg-red-900/20 border border-red-800 text-red-300 rounded-xl text-sm text-center">
          {cameraError}
        </div>
      )}

      <div className="relative overflow-hidden rounded-2xl border-2 border-white/10 bg-black min-h-75 flex items-center justify-center shadow-inner shadow-black">
        <div id="qr-reader" className="w-full h-full" />
      </div>

      {/* Scan State Feedback */}
      <ScanFeedback state={scanState} />
    </div>
  );
}

function ScanFeedback({ state }: { state: ScanState }) {
  if (state.type === "idle") return null;

  if (state.type === "processing") {
    return (
      <div className="p-4 rounded-2xl border bg-blue-500/10 border-blue-500/30 text-blue-400 text-center animate-pulse">
        <p className="font-bold">Processing...</p>
      </div>
    );
  }

  if (state.type === "success") {
    const action = state.data.action;
    const actionConfig = {
      check_in: {
        bg: "bg-green-500/10 border-green-500/30",
        text: "text-green-400",
        icon: "✅",
        label: "Checked In",
      },
      check_out: {
        bg: "bg-cyan-500/10 border-cyan-500/30",
        text: "text-cyan-400",
        icon: "👋",
        label: "Checked Out",
      },
      already_completed: {
        bg: "bg-yellow-500/10 border-yellow-500/30",
        text: "text-yellow-400",
        icon: "⚠️",
        label: "Already Completed",
      },
    };

    const config = actionConfig[action];

    return (
      <div
        className={`p-4 rounded-2xl border ${config.bg} ${config.text} text-center`}
      >
        <p className="text-2xl mb-1">{config.icon}</p>
        <p className="font-bold text-lg">{config.label}</p>
        <p className="text-sm opacity-80">{state.data.attendee_name}</p>
        {state.data.guests_count > 0 && (
          <p className="text-xs opacity-60 mt-1">
            +{state.data.guests_count} guest(s) = {state.data.total_headcount}{" "}
            total
          </p>
        )}
      </div>
    );
  }

  if (state.type === "error") {
    const errorConfig = {
      invalid: { icon: "❌", title: "Invalid QR Code" },
      duplicate: { icon: "🔄", title: "Already Scanned" },
      expired: { icon: "⏰", title: "QR Expired" },
      unauthorized: { icon: "🚫", title: "Unauthorized" },
      default: { icon: "⚠️", title: "Scan Failed" },
    };

    const config = errorConfig[state.code || "default"];

    return (
      <div className="p-4 rounded-2xl border bg-red-500/10 border-red-500/30 text-red-400 text-center">
        <p className="text-2xl mb-1">{config.icon}</p>
        <p className="font-bold text-lg">{config.title}</p>
        <p className="text-sm opacity-80">{state.message}</p>
      </div>
    );
  }

  return null;
}

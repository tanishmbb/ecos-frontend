import { Button } from "@components/ui/Button";
import { Card } from "@components/ui/Card";
import { useEffect, useRef, useState } from "react";
import { Html5Qrcode, Html5QrcodeSupportedFormats } from "html5-qrcode";

import { scanAttendanceApi } from "@api/events.api";

interface ScanAttendanceProps {
  eventId: number | null;
}

type ScanResult =
  | { type: "success"; message: string }
  | { type: "error"; message: string }
  | null;

export default function ScanAttendance({ eventId }: ScanAttendanceProps) {
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const isRunningRef = useRef(false);

  const [lastScanned, setLastScanned] = useState<string | null>(null);
  const [result, setResult] = useState<ScanResult>(null);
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

  const startScan = async () => {
    if (!eventId) {
      setResult({
        type: "error",
        message: "Please select an event first.",
      });
      return;
    }

    setCameraError(null);
    setResult(null);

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
          setResult({ type: "success", message: "Processing…" });

          try {
            const res = await scanAttendanceApi(decodedText);
            setResult({
              type: "success",
              message: res.message || "Check-in successful",
            });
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

            setResult({ type: "error", message: msg });
          }
        },
        () => {}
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
      <Card className="p-12 text-center border-dashed">
        <div className="text-4xl mb-4 opacity-50">📸</div>
        <p className="text-gray-400">
          Select an event from the dropdown above to start scanning.
        </p>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card className="flex justify-between items-center p-4">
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
          <Button variant="danger" size="sm" onClick={stopScan}>
            Stop
          </Button>
        ) : (
          <Button
            size="sm"
            onClick={startScan}
            className="bg-green-500/20 text-green-400 hover:bg-green-500/30 border-green-500/30"
          >
            Start
          </Button>
        )}
      </Card>

      {cameraError && (
        <div className="p-4 bg-red-900/20 border border-red-800 text-red-300 rounded-xl text-sm text-center">
          {cameraError}
        </div>
      )}

      <div className="relative overflow-hidden rounded-2xl border-2 border-white/10 bg-black min-h-75 flex items-center justify-center shadow-inner shadow-black">
        <div id="qr-reader" className="w-full h-full" />
      </div>

      {result && (
        <div
          className={`p-6 rounded-2xl border text-center transition-all ${
            result.type === "success"
              ? "bg-green-500/10 border-green-500/30 text-green-400"
              : "bg-red-500/10 border-red-500/30 text-red-400"
          }`}
        >
          <p className="font-bold text-lg">{result.message}</p>
        </div>
      )}
    </div>
  );
}

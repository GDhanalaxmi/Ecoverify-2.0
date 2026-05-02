import { useEffect, useRef, useState } from "react";
import { BrowserMultiFormatReader } from "@zxing/browser";
import { Camera, X } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function BarcodeScanner({ onDetected, onClose }: { onDetected: (code: string) => void; onClose: () => void; }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const controlsRef = useRef<{ stop: () => void } | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const reader = new BrowserMultiFormatReader();
    let cancelled = false;
    (async () => {
      try {
        const devices = await BrowserMultiFormatReader.listVideoInputDevices();
        if (!devices.length) throw new Error("No camera available");
        const rear = devices.find((d) => /back|rear|environment/i.test(d.label)) || devices[0];
        if (cancelled) return;
        const controls = await reader.decodeFromVideoDevice(rear.deviceId, videoRef.current!, (result, _err, ctrl) => {
          if (result) {
            ctrl.stop();
            onDetected(result.getText());
          }
        });
        controlsRef.current = controls;
      } catch (e: any) {
        setError(e?.message || "Camera access denied");
      }
    })();
    return () => { cancelled = true; controlsRef.current?.stop(); };
  }, [onDetected]);

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-foreground/80 backdrop-blur-sm p-4 animate-fade-up">
      <div className="relative w-full max-w-lg rounded-3xl bg-card shadow-card overflow-hidden">
        <div className="flex items-center justify-between p-4 border-b border-border">
          <div className="flex items-center gap-2">
            <Camera className="h-4 w-4 text-primary" />
            <span className="font-medium text-sm">Scan barcode</span>
          </div>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-muted"><X className="h-4 w-4" /></button>
        </div>
        <div className="aspect-square bg-foreground relative">
          {error ? (
            <div className="absolute inset-0 grid place-items-center text-primary-foreground p-6 text-center text-sm">
              {error}<br />Try the manual entry instead.
            </div>
          ) : (
            <>
              <video ref={videoRef} className="absolute inset-0 h-full w-full object-cover" muted playsInline />
              <div className="absolute inset-0 pointer-events-none grid place-items-center">
                <div className="w-3/4 h-1/3 border-2 border-primary-glow/80 rounded-2xl shadow-glow" />
              </div>
            </>
          )}
        </div>
        <div className="p-4 text-xs text-muted-foreground text-center">
          Point your camera at any product barcode
        </div>
      </div>
    </div>
  );
}

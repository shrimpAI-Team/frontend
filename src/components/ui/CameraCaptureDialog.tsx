import { useEffect, useRef, useState } from "react";
import { useI18nStore } from "../../store/i18n.store";

export function CameraCaptureDialog({ onCapture, onClose }: {
  onCapture: (file: File) => void;
  onClose: () => void;
}) {
  const { t } = useI18nStore();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [settings, setSettings] = useState<MediaTrackSettings | null>(null);
  const [switchFrom, setSwitchFrom] = useState<MediaTrackSettings | null>(null);
  const [switchFailed, setSwitchFailed] = useState(false);
  const [ready, setReady] = useState(false);
  const [capturing, setCapturing] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const preview = video;
    let cancelled = false;
    let stream: MediaStream | undefined;

    function releaseCamera() {
      if (!stream) return;
      stream.getTracks().forEach((track) => track.stop());
      if (preview.srcObject === stream) preview.srcObject = null;
      stream = undefined;
    }

    async function openCamera(constraints: MediaTrackConstraints, previousDeviceId?: string) {
      if (cancelled) return;
      const camera = await navigator.mediaDevices.getUserMedia({ video: constraints, audio: false });
      if (cancelled) {
        camera.getTracks().forEach((track) => track.stop());
        return;
      }
      stream = camera;
      const active = camera.getVideoTracks()[0].getSettings();
      if (previousDeviceId && active.deviceId === previousDeviceId) {
        throw new Error("The browser returned the same camera");
      }
      preview.srcObject = camera;
      await preview.play();
      if (!cancelled) {
        setSettings(active);
        setReady(true);
      }
    }

    async function startCamera() {
      try {
        if (!navigator.mediaDevices?.getUserMedia) throw new Error("Camera unavailable");
        if (!switchFrom) {
          await openCamera({ facingMode: { ideal: "environment" } });
          return;
        }

        try {
          const facing = switchFrom.facingMode;
          if (facing === "user" || facing === "environment") {
            const opposite = facing === "user" ? "environment" : "user";
            await openCamera({ facingMode: { exact: opposite } }, switchFrom.deviceId);
          } else {
            const devices = await navigator.mediaDevices.enumerateDevices();
            const alternate = devices.find((device) =>
              device.kind === "videoinput" && device.deviceId && device.deviceId !== switchFrom.deviceId);
            if (!switchFrom.deviceId || !alternate) throw new Error("No alternate camera");
            await openCamera({ deviceId: { exact: alternate.deviceId } }, switchFrom.deviceId);
          }
        } catch {
          if (cancelled) return;
          releaseCamera();
          const previous = switchFrom.deviceId ? { deviceId: { exact: switchFrom.deviceId } }
            : { facingMode: { ideal: switchFrom.facingMode || "environment" } };
          await openCamera(previous);
          if (!cancelled) setSwitchFailed(true);
        }
      } catch {
        releaseCamera();
        if (!cancelled) {
          setError("Không mở được camera trong trình duyệt. Hãy kiểm tra quyền camera hoặc thử dùng camera của thiết bị.");
        }
      }
    }
    void startCamera();
    return () => {
      cancelled = true;
      releaseCamera();
    };
  }, [switchFrom]);

  function switchCamera() {
    if (!settings) return;
    setReady(false);
    setError("");
    setSwitchFailed(false);
    setSwitchFrom({ ...settings });
  }

  function capture() {
    const video = videoRef.current;
    if (!video?.videoWidth || !video.videoHeight || capturing) return;
    const canvas = document.createElement("canvas");
    const scale = Math.min(1, 1600 / Math.max(video.videoWidth, video.videoHeight));
    canvas.width = Math.max(1, Math.round(video.videoWidth * scale));
    canvas.height = Math.max(1, Math.round(video.videoHeight * scale));
    const context = canvas.getContext("2d");
    if (!context) {
      setError("Không thể chụp ảnh. Vui lòng thử lại.");
      return;
    }
    setCapturing(true);
    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    canvas.toBlob((blob) => {
      if (!dialogRef.current?.open) return;
      if (blob) {
        onCapture(new File([blob], `anh-chup-${Date.now()}.jpg`, { type: "image/jpeg" }));
      } else {
        setCapturing(false);
        setError("Không thể lưu ảnh chụp. Vui lòng thử lại.");
      }
    }, "image/jpeg", 0.9);
  }

  return (
    <dialog ref={dialogRef} aria-labelledby="camera-capture-title"
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      className="fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-lg overflow-auto rounded-2xl border border-slate-200 bg-white p-4 text-slate-900 shadow-xl backdrop:bg-slate-950/60 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
      <h2 id="camera-capture-title" className="mb-3 text-lg font-semibold">Chụp ảnh</h2>
      <video ref={videoRef} muted autoPlay playsInline
        className="aspect-video max-h-[55dvh] w-full rounded-xl bg-slate-950 object-contain" />
      {error ? <p className="mt-2 text-sm text-red-700 dark:text-red-300" role="alert">{error}</p>
        : !ready && <p className="mt-2 text-sm" role="status">Đang mở camera…</p>}
      {switchFailed && <p className="mt-2 text-sm" role="status">{t("cameraSwitchUnavailable")}</p>}
      <div className="mt-4 flex flex-wrap justify-end gap-2">
        {settings && (ready || !error) && (
          <button type="button" onClick={switchCamera} disabled={!ready || capturing}
            className="mr-auto cursor-pointer rounded-lg border border-slate-300 px-4 py-2 text-sm dark:border-slate-600 disabled:cursor-not-allowed disabled:opacity-50">
            {t(settings.facingMode === "user" ? "switchToRearCamera"
              : settings.facingMode === "environment" ? "switchToFrontCamera" : "switchCamera")}
          </button>
        )}
        <button type="button" onClick={onClose}
          className="cursor-pointer rounded-lg border border-slate-300 px-4 py-2 text-sm dark:border-slate-600">
          Hủy
        </button>
        {!ready && error ? (
          <label className="cursor-pointer rounded-lg bg-cyan-700 px-4 py-2 text-sm font-semibold text-white focus-within:ring-2 focus-within:ring-cyan-500">
            Dùng camera thiết bị
            <input type="file" accept="image/jpeg,image/png,image/webp" capture="environment" className="sr-only"
              onChange={(event) => {
                const file = event.currentTarget.files?.[0];
                if (file) onCapture(file);
              }} />
          </label>
        ) : (
          <button type="button" onClick={capture} disabled={!ready || capturing}
            className="cursor-pointer rounded-lg bg-cyan-700 px-4 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50">
            Chụp ảnh
          </button>
        )}
      </div>
    </dialog>
  );
}

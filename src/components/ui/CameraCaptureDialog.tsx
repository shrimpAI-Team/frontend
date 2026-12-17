import { useEffect, useRef, useState } from "react";
import { useI18nStore } from "../../store/i18n.store";

type StillPhotoCamera = new (track: MediaStreamTrack) => { takePhoto: () => Promise<Blob> };

function encodeCameraPhoto(
  image: CanvasImageSource, width: number, height: number, maxSide: number, quality: number,
): Promise<Blob | null> {
  const canvas = document.createElement("canvas");
  const scale = Math.min(1, maxSide / Math.max(width, height));
  canvas.width = Math.max(1, Math.round(width * scale));
  canvas.height = Math.max(1, Math.round(height * scale));
  const context = canvas.getContext("2d");
  if (!context) return Promise.resolve(null);
  context.imageSmoothingQuality = "high";
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", quality));
}

export function CameraCaptureDialog({ onCapture, onClose, preferStillPhoto = false }: {
  preferStillPhoto?: boolean;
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
      const video = preferStillPhoto
        ? { width: { ideal: 1920 }, height: { ideal: 1080 }, ...constraints }
        : constraints;
      const camera = await navigator.mediaDevices.getUserMedia({ video, audio: false });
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
  }, [switchFrom, preferStillPhoto]);

  function switchCamera() {
    if (!settings) return;
    setReady(false);
    setError("");
    setSwitchFailed(false);
    setSwitchFrom({ ...settings });
  }

  async function capture() {
    const video = videoRef.current;
    if (!video?.videoWidth || !video.videoHeight || capturing) return;
    setCapturing(true);
    setError("");

    try {
      const maxSide = preferStillPhoto ? 2400 : 1600;
      const quality = preferStillPhoto ? 0.96 : 0.9;
      let photo: Blob | null = null;
      const StillCamera = (window as Window & { ImageCapture?: StillPhotoCamera }).ImageCapture;
      if (preferStillPhoto && StillCamera && video.srcObject instanceof MediaStream) {
        const track = video.srcObject.getVideoTracks()[0];
        if (track?.readyState === "live") {
          try {
            const still = await new StillCamera(track).takePhoto();
            if (still.size && dialogRef.current?.open) {
              const bitmap = await createImageBitmap(still, { imageOrientation: "from-image" });
              try {
                if (dialogRef.current?.open) {
                  photo = await encodeCameraPhoto(bitmap, bitmap.width, bitmap.height, maxSide, quality);
                }
              } finally {
                bitmap.close();
              }
            }
          } catch {
            // Some WebViews only expose frames from the preview stream.
          }
        }
      }

      if (!dialogRef.current?.open) return;
      if (!photo) {
        photo = await encodeCameraPhoto(video, video.videoWidth, video.videoHeight, maxSide, quality);
      }

      if (!dialogRef.current?.open) return;
      if (!photo) throw new Error("Photo unavailable");
      onCapture(new File([photo], "anh-chup-" + Date.now() + ".jpg", { type: "image/jpeg" }));
    } catch {
      if (dialogRef.current?.open) setError("Không thể lưu ảnh chụp. Vui lòng thử lại.");
    } finally {
      if (dialogRef.current?.open) setCapturing(false);
    }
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

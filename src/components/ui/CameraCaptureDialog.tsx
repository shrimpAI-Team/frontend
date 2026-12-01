import { useEffect, useRef, useState } from "react";

export function CameraCaptureDialog({ onCapture, onClose }: {
  onCapture: (file: File) => void;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [ready, setReady] = useState(false);
  const [capturing, setCapturing] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const dialog = dialogRef.current;
    const video = videoRef.current;
    dialog?.showModal();
    let cancelled = false;
    let stream: MediaStream | undefined;

    async function startCamera() {
      try {
        if (!navigator.mediaDevices?.getUserMedia) throw new Error("Camera unavailable");
        const camera = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: "environment" } },
          audio: false,
        });
        if (cancelled || !video) {
          camera.getTracks().forEach((track) => track.stop());
          return;
        }
        stream = camera;
        video.srcObject = stream;
        await video.play();
      } catch {
        stream?.getTracks().forEach((track) => track.stop());
        if (!cancelled) {
          setReady(false);
          setError("Không mở được camera trong trình duyệt. Hãy kiểm tra quyền camera hoặc thử dùng camera của thiết bị.");
        }
      }
    }
    void startCamera();
    return () => {
      cancelled = true;
      stream?.getTracks().forEach((track) => track.stop());
      if (video) video.srcObject = null;
      dialog?.close();
    };
  }, []);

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
      <video ref={videoRef} muted autoPlay playsInline onPlaying={() => setReady(true)}
        className="aspect-video max-h-[55dvh] w-full rounded-xl bg-slate-950 object-contain" />
      {error ? <p className="mt-2 text-sm text-red-700 dark:text-red-300" role="alert">{error}</p>
        : !ready && <p className="mt-2 text-sm" role="status">Đang mở camera…</p>}
      <div className="mt-4 flex flex-wrap justify-end gap-2">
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

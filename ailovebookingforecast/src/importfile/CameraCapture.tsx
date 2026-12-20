import { useEffect, useRef, useState } from "react";
import { PRIMARY_BUTTON, SMALL_BUTTON } from "@forecast/components/styles";

interface CameraCaptureProps {
  onCapture: (photo: File) => void;
  onCancel: () => void;
}

/*
  Live camera view for computers. Desktop browsers ignore the capture attribute on file inputs and
  show a file picker instead, so we open the camera ourselves and take a still from the video.
*/
export function CameraCapture({ onCapture, onCancel }: CameraCaptureProps) {
  const video = useRef<HTMLVideoElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    let opened: MediaStream | null = null;
    navigator.mediaDevices
      .getUserMedia({
        video: { facingMode: "environment", width: { ideal: 1920 }, height: { ideal: 1080 } },
        audio: false,
      })
      .then((media) => {
        if (!active) {
          media.getTracks().forEach((track) => track.stop());
          return;
        }
        opened = media;
        setStream(media);
        if (video.current) video.current.srcObject = media;
      })
      .catch((reason: unknown) => {
        if (active) setError(cameraErrorMessage(reason));
      });
    /* Switches the camera off when the view closes. */
    return () => {
      active = false;
      opened?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  const takePhoto = () => {
    const source = video.current;
    if (!source || !source.videoWidth) return;
    const canvas = document.createElement("canvas");
    canvas.width = source.videoWidth;
    canvas.height = source.videoHeight;
    canvas.getContext("2d")?.drawImage(source, 0, 0);
    canvas.toBlob(
      (blob) => {
        if (blob) onCapture(new File([blob], "camera-scan.jpg", { type: "image/jpeg" }));
      },
      "image/jpeg",
      0.9,
    );
  };

  return (
    <div className="mt-3 rounded-xl border border-gold/15 bg-ink/50 p-2">
      {error ? (
        <p className="p-3 text-sm text-red-300">{error}</p>
      ) : (
        <video
          ref={video}
          autoPlay
          playsInline
          muted
          className="mx-auto max-h-72 w-full rounded-lg bg-black object-contain"
        />
      )}
      <div className="mt-2 flex justify-center gap-2">
        <button type="button" className={SMALL_BUTTON} onClick={onCancel}>
          Close camera
        </button>
        {!error && (
          <button type="button" className={PRIMARY_BUTTON} disabled={!stream} onClick={takePhoto}>
            Take photo
          </button>
        )}
      </div>
    </div>
  );
}

function cameraErrorMessage(reason: unknown): string {
  const name = reason instanceof DOMException ? reason.name : "";
  if (name === "NotAllowedError" || name === "SecurityError") {
    return "Camera access is blocked. Allow the camera using the icon in the browser's address bar, then try again, or use Import file.";
  }
  if (name === "NotFoundError" || name === "OverconstrainedError") {
    return "No camera was found on this device. Use Import file instead.";
  }
  if (name === "NotReadableError") {
    return "The camera is being used by another app. Close that app and try again.";
  }
  return "The camera could not be opened. Use Import file instead.";
}

import { useCallback, useRef, useState } from "react";

export function useRecorder() {
  const mediaRecorderRef =
    useRef<MediaRecorder | null>(null);

  const streamRef =
    useRef<MediaStream | null>(null);

  const chunksRef =
    useRef<Blob[]>([]);

  const [isRecording, setIsRecording] =
    useState(false);

  const startRecording = useCallback(async () => {
    try {
      if (!navigator.mediaDevices?.getDisplayMedia) {
        throw new Error(
          "Screen recording is not supported by this browser."
        );
      }

      const stream =
        await navigator.mediaDevices.getDisplayMedia({
          video: true,
          audio: false,
        });

      streamRef.current = stream;
      chunksRef.current = [];

      const recorder = new MediaRecorder(stream, {
        mimeType: "video/webm",
      });

      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, {
          type: "video/webm",
        });

        const url = URL.createObjectURL(blob);

        const anchor =
          document.createElement("a");

        anchor.href = url;
        anchor.download = `code-animation-${Date.now()}.webm`;

        anchor.click();

        URL.revokeObjectURL(url);

        chunksRef.current = [];
      };

      stream.getVideoTracks()[0].onended = () => {
        stopRecording();
      };

      recorder.start();

      setIsRecording(true);
    } catch (error) {
      console.error(
        "Recording failed:",
        error
      );
    }
  }, []);

  const stopRecording = useCallback(() => {
    const recorder =
      mediaRecorderRef.current;

    if (
      recorder &&
      recorder.state !== "inactive"
    ) {
      recorder.stop();
    }

    streamRef.current?.getTracks().forEach(
      (track) => track.stop()
    );

    mediaRecorderRef.current = null;
    streamRef.current = null;

    setIsRecording(false);
  }, []);

  return {
    isRecording,
    startRecording,
    stopRecording,
  };
}
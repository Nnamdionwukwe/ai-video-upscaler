// src/pipeline/transcode.ts
import {
  SimpleDemuxer,
  VideoDecodeStream,
  VideoProcessStream,
  VideoEncodeStream,
  SimpleMuxer,
} from "webcodecs-utils";

export async function upscaleVideo(
  file: File,
  targetHeight: number,
  bitrate: number,
) {
  const demuxer = new SimpleDemuxer(file);
  await demuxer.load();

  const decoderConfig = await demuxer.getVideoDecoderConfig();

  // Calculate output dimensions maintaining aspect ratio
  const aspectRatio = decoderConfig.codedWidth / decoderConfig.codedHeight;
  const outputHeight = targetHeight;
  const outputWidth = Math.round(outputHeight * aspectRatio);

  const encoderConfig = {
    codec: "avc1.4d0034", // H.264 Main Level 5.2, widely supported
    width: outputWidth,
    height: outputHeight,
    bitrate: bitrate,
    framerate: 30,
    hardwareAcceleration: "prefer-hardware" as const,
  };

  const muxer = new SimpleMuxer({ video: "avc" });

  await demuxer
    .videoStream()
    .pipeThrough(new VideoDecodeStream(decoderConfig))
    .pipeThrough(
      new VideoProcessStream(async (frame) => {
        // Send frame to AI worker, receive upscaled bitmap
        const bitmap = await processFrameWithAI(frame);
        return new VideoFrame(bitmap, {
          timestamp: frame.timestamp,
          duration: frame.duration,
        });
      }),
    )
    .pipeThrough(new VideoEncodeStream(encoderConfig))
    .pipeTo(muxer.videoSink());

  const blob = await muxer.finalize();
  return blob;
}

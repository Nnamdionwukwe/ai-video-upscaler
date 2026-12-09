// src/components/UpscaleControls.tsx
import { useState } from "react";

const RESOLUTIONS = ["480P", "720P", "1080P", "2K/4K"] as const;
const RESOLUTION_HEIGHTS = {
  "480P": 480,
  "720P": 720,
  "1080P": 1080,
  "2K/4K": 2160,
};

export function UpscaleControls({
  onStart,
}: {
  onStart: (config: any) => void;
}) {
  const [resolution, setResolution] =
    useState<(typeof RESOLUTIONS)[number]>("1080P");
  const [bitrate, setBitrate] = useState(20);
  const [frameRate, setFrameRate] = useState(30);
  const [aiEnhance, setAiEnhance] = useState(true);

  return (
    <div className="controls">
      {/* AI ultra HD toggle */}
      <label>
        <span>AI ultra HD</span>
        <input
          type="checkbox"
          checked={aiEnhance}
          onChange={(e) => setAiEnhance(e.target.checked)}
        />
      </label>

      {/* Resolution selector */}
      <div className="slider-group">
        <label>Resolution</label>
        <input
          type="range"
          min="0"
          max="3"
          step="1"
          value={RESOLUTIONS.indexOf(resolution)}
          onChange={(e) => setResolution(RESOLUTIONS[+e.target.value])}
        />
        <span>{resolution}</span>
      </div>

      {/* Bitrate slider */}
      <div className="slider-group">
        <label>Bitrate (Mbps)</label>
        <input
          type="range"
          min="5"
          max="100"
          step="5"
          value={bitrate}
          onChange={(e) => setBitrate(+e.target.value)}
        />
        <span>{bitrate} Mbps</span>
      </div>

      <button
        onClick={() =>
          onStart({
            height: RESOLUTION_HEIGHTS[resolution],
            bitrate: bitrate * 1_000_000,
            frameRate,
            aiEnhance,
          })
        }
      >
        Export
      </button>
    </div>
  );
}

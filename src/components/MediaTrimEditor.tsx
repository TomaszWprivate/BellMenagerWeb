import type { MediaResponse } from "@/api/generated/schemas";
import { PlaybackTrimControls } from "@/components/PlaybackTrimControls";
import { useMediaDuration } from "@/hooks/useMediaDuration";

type MediaTrimEditorProps = {
  item: MediaResponse;
  trimStart: number;
  trimEnd: number | null;
  disabled?: boolean;
  labels: {
    section: string;
    start: string;
    end: string;
    endPlaceholder: string;
  };
  onChange: (values: { trimStart: number; trimEnd: number | null }) => void;
};

export function MediaTrimEditor({
  item,
  trimStart,
  trimEnd,
  disabled = false,
  labels,
  onChange,
}: MediaTrimEditorProps) {
  const duration = useMediaDuration(item.id);

  return (
    <PlaybackTrimControls
      idPrefix={item.id}
      trimStart={trimStart}
      trimEnd={trimEnd}
      duration={duration}
      disabled={disabled}
      labels={labels}
      onChange={onChange}
    />
  );
}

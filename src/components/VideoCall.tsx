import { memo } from "react";

interface Props {
  roomId: string;
  displayName: string;
}

/**
 * Memoized Jitsi iframe. The parent re-renders every 30s to re-evaluate the
 * join window; without memo, the iframe re-mounts and Jitsi's internal
 * MutationObserver throws "Cannot set property attributeName of MutationRecord".
 */
function VideoCallImpl({ roomId, displayName }: Props) {
  const src = `https://meet.jit.si/medilink-${roomId}#userInfo.displayName=%22${encodeURIComponent(displayName)}%22&config.prejoinPageEnabled=false&config.disableDeepLinking=true`;
  return (
    <iframe
      title="Video consultation"
      src={src}
      allow="camera; microphone; fullscreen; display-capture; autoplay"
      className="w-full h-full border-0"
    />
  );
}

export const VideoCall = memo(VideoCallImpl, (prev, next) => prev.roomId === next.roomId && prev.displayName === next.displayName);

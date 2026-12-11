import MediaManager from "@/components/admin/MediaManager";

export default function AdminAudios() {
  return <MediaManager type="audio" title="Audios" intro="Upload songs, talks or programme recordings." publicHref="/audios" />;
}

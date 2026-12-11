import MediaManager from "@/components/admin/MediaManager";

export default function AdminMagazines() {
  return <MediaManager type="magazine" title="Magazines" intro="Upload a new issue as a PDF, with a cover image if you have one." publicHref="/magazines" />;
}

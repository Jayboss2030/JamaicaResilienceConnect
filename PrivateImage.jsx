import { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Image } from "@/components/ui/image";
import { cn } from "@/lib/utils";

/** Private uploads need a short-lived signed URL; never store the signed value. */
export default function PrivateImage({ fileUri, alt, className }) {
  const [url, setUrl] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let alive = true;
    setUrl(null);
    setFailed(false);
    if (!fileUri) return undefined;
    base44.integrations.Core.CreateFileSignedUrl({ file_uri: fileUri })
      .then((res) => alive && setUrl(res.signed_url))
      .catch(() => alive && setFailed(true));
    return () => {
      alive = false;
    };
  }, [fileUri]);

  if (failed) {
    return (
      <div className={cn("flex items-center justify-center rounded-lg border border-dashed border-border bg-muted p-4 text-xs text-muted-foreground", className)}>
        Photograph could not be loaded
      </div>
    );
  }

  if (!url) return <div className={cn("animate-pulse rounded-lg bg-muted", className)} aria-hidden="true" />;

  return <Image src={url} alt={alt} className={className} fittingType="fill" />;
}
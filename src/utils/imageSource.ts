import { dummyProfile } from "@/image/illustrator";
import type { ImageURISource } from "react-native";

export type SingleImageSource = number | ImageURISource;

export function buildAvatarSource(url?: string | null): SingleImageSource {
  const clean = url?.trim();
  if (clean && /^https?:\/\//i.test(clean)) {
    return { uri: clean };
  }
  return dummyProfile as SingleImageSource;
}

export function toSingleImageSource(source?: unknown): SingleImageSource {
  if (typeof source === "number") {
    return source;
  }
  if (
    typeof source === "object" &&
    source !== null &&
    !Array.isArray(source) &&
    "uri" in source
  ) {
    return source as ImageURISource;
  }
  return dummyProfile as SingleImageSource;
}
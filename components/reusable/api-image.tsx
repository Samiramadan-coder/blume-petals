"use client";

import Image, { type ImageProps } from "next/image";
import { useEffect, useRef, useState } from "react";

const RETRY_DELAYS_MS = [1000, 3000];

/**
 * `next/image` for pictures hosted on the API. The image optimizer answers with
 * an error when the API is slow (7s limit) or refuses a burst of requests, and
 * browsers never retry a failed <img>, so it would stay blank until a refresh.
 */
export default function ApiImage({ alt, ...props }: Omit<ImageProps, "onError">) {
  const [attempt, setAttempt] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  function handleError() {
    const delay = RETRY_DELAYS_MS[attempt];
    if (delay === undefined) return;

    clearTimeout(timer.current);
    // The random part keeps images that failed together from retrying together.
    timer.current = setTimeout(
      () => setAttempt(attempt + 1),
      delay + Math.random() * 1000,
    );
  }

  // A new key mounts a new <img>, which makes the browser request it again.
  return <Image key={attempt} alt={alt} {...props} onError={handleError} />;
}

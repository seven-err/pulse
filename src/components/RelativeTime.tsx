import { useEffect, useState } from "react";
import { formatRelativeTime } from "../utils/formatRelativeTime";

interface RelativeTimeProps {
  value?: string;
  fallback?: string;
  className?: string;
}

export function RelativeTime({ value, fallback = "", className }: RelativeTimeProps) {
  const [, setTick] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => setTick((tick) => tick + 1), 60000);
    return () => window.clearInterval(id);
  }, []);

  const text = value ? formatRelativeTime(value) : fallback;

  return <span className={className}>{text}</span>;
}

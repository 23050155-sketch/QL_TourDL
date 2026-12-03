import { useEffect, useMemo, useState } from "react";

function shuffle(items) {
  const result = [...items];

  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }

  return result;
}

const EMPTY = [];

export default function useRotatingList(
  items,
  pageSize,
  intervalMs
) {
  const source = Array.isArray(items) ? items : EMPTY;

  const shuffled = useMemo(() => {
    const unique = [
      ...new Map(source.map(item => [item.id, item])).values()
    ];

    return shuffle(unique);
  }, [source]);

  const [page, setPage] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [manualPause, setManualPause] = useState(false);

  const [hidden, setHidden] = useState(
    () => document.hidden
  );

  const pageCount = Math.max(
    1,
    Math.ceil(shuffled.length / pageSize)
  );

  const currentPage = page % pageCount;

  useEffect(() => {
    setPage(0);
  }, [shuffled]);

  useEffect(() => {
    const handleVisibility = () => {
      setHidden(document.hidden);
    };

    document.addEventListener(
      "visibilitychange",
      handleVisibility
    );

    return () => {
      document.removeEventListener(
        "visibilitychange",
        handleVisibility
      );
    };
  }, []);

  useEffect(() => {
    if (
      pageCount <= 1 ||
      hovered ||
      focused ||
      manualPause ||
      hidden
    ) {
      return;
    }

    const timer = window.setInterval(() => {
      setPage(p => (p + 1) % pageCount);
    }, intervalMs);

    return () => window.clearInterval(timer);

  }, [
    pageCount,
    intervalMs,
    hovered,
    focused,
    manualPause,
    hidden
  ]);

  const visible = useMemo(() => {
    const start = currentPage * pageSize;
    const result = shuffled.slice(start, start + pageSize);

    const remaining = Math.min(
      pageSize,
      shuffled.length
    ) - result.length;

    if (remaining > 0) {
      result.push(...shuffled.slice(0, remaining));
    }

    return result;
  }, [shuffled, currentPage, pageSize]);

  return {
    visible,
    currentPage,
    pageCount,
    total: shuffled.length,
    manualPause,

    togglePause: () => setManualPause(p => !p),

    next: () => setPage(
      p => (p + 1) % pageCount
    ),

    previous: () => setPage(
      p => (p - 1 + pageCount) % pageCount
    ),

    pauseProps: {
      onMouseEnter: () => setHovered(true),
      onMouseLeave: () => setHovered(false),
      onFocusCapture: () => setFocused(true),

      onBlurCapture: event => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setFocused(false);
        }
      }
    }
  };
}
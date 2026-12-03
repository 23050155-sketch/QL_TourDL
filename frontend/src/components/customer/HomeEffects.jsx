import api from "@/services/api";
import useReducedMotion from "@/hooks/useReducedMotion";
import {
  useEffect,
  useRef,
  useState
} from "react";

import {
  ArrowUp,
  MapPin,
  Plane,
  Map
} from "lucide-react";

import "./HomePremium.css";



export function Reveal({ children, className = "" }) {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);
  const reduced = useReducedMotion();

  useEffect(() => {
    const node = ref.current;

    if (!node || reduced) return;

    const observer = new IntersectionObserver(
      entries => {
        if (entries[0].isIntersecting) {
          setShown(true);
          observer.disconnect();
        }
      },
      { threshold: 0.08 }
    );

    observer.observe(node);

    return () => observer.disconnect();
  }, [reduced]);

  return (
    <div
      ref={ref}
      className={[
        "vt-reveal",
        shown || reduced ? "vt-reveal-shown" : "",
        className
      ].join(" ")}
    >
      {children}
    </div>
  );
}

function Counter({ value, active }) {
  const reduced = useReducedMotion();
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!active || reduced) return;

    let frame;
    const start = performance.now();

    function tick(now) {
      const progress = Math.min(
        (now - start) / 1500,
        1
      );

      const eased = 1 - Math.pow(1 - progress, 3);

      setCount(Math.round(value * eased));

      if (progress < 1) {
        frame = requestAnimationFrame(tick);
      }
    }

    frame = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(frame);
  }, [value, active, reduced]);

  return (
    <span aria-label={String(value)}>
      {reduced ? value : count}
    </span>
  );
}

export function HomeStats({ tours, destinations }) {
  const ref = useRef(null);
  const [active, setActive] = useState(false);

  // VT_DYNAMIC_STATS_V42

  const [liveStats, setLiveStats] = useState(null);

  const tourCount = liveStats?.tours ??
    new Set(tours.map(item => item.id)).size;

  const destinationCount = liveStats?.destinations ??
    new Set(destinations.map(item => item.id)).size;

  // Total administrative units in Vietnam.
  const provinceCount = 34;

  useEffect(() => {
    let disposed = false;
    let busy = false;
    const controller = new AbortController();

    async function refresh() {
      if (disposed || busy || document.hidden) return;

      busy = true;

      try {
        const [tourResponse, destinationResponse] =
          await Promise.all([
            api.get("/tours/search", {
              params: {
                page: 1,
                page_size: 1
              },
              signal: controller.signal
            }),
            api.get("/destinations/", {
              signal: controller.signal
            })
          ]);

        const total = tourResponse.data.total;
        const items = destinationResponse.data;

        if (
          !Number.isInteger(total) ||
          total < 0 ||
          !Array.isArray(items)
        ) {
          throw new Error("Invalid statistics response");
        }

        const next = {
          tours: total,
          destinations: new Set(
            items.map(item => item.id)
          ).size
        };

        if (!disposed) {
          setLiveStats(previous => {
            if (
              previous?.tours === next.tours &&
              previous?.destinations === next.destinations
            ) {
              return previous;
            }

            return next;
          });
        }
      } catch (error) {
        if (!disposed) {
          console.warn("Statistics refresh failed", error);
        }
      } finally {
        busy = false;
      }
    }

    function onVisibilityChange() {
      if (!document.hidden) refresh();
    }

    refresh();

    const timer = window.setInterval(refresh, 15000);

    document.addEventListener(
      "visibilitychange",
      onVisibilityChange
    );

    window.addEventListener("focus", refresh);

    return () => {
      disposed = true;
      controller.abort();

      window.clearInterval(timer);

      document.removeEventListener(
        "visibilitychange",
        onVisibilityChange
      );

      window.removeEventListener("focus", refresh);
    };
  }, []);

  useEffect(() => {
    if (!ref.current) return;

    const observer = new IntersectionObserver(
      entries => {
        if (entries[0].isIntersecting) {
          setActive(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );

    observer.observe(ref.current);

    return () => observer.disconnect();
  }, []);

  const stats = [
    {
      icon: Plane,
      value: tourCount,
      label: "Tour du l\u1ecbch"
    },
    {
      icon: MapPin,
      value: destinationCount,
      label: "\u0110i\u1ec3m \u0111\u1ebfn"
    },
    {
      icon: Map,
      value: provinceCount,
      label: "T\u1ec9nh / Th\u00e0nh ph\u1ed1 Vi\u1ec7t Nam"
    }
  ];

  return (
    <section
      ref={ref}
      className="vt-stats-wrapper"
      aria-label="VietTour statistics"
    >
      <div className="vt-stats">
        {stats.map(({ icon: Icon, value, label }) => (
          <div key={label} className="vt-stat">
            <div className="vt-stat-icon">
              <Icon size={27} />
            </div>

            <div>
              <strong className="vt-stat-number">
                <Counter value={value} active={active} />
              </strong>

              <div className="vt-stat-label">
                {label}
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export function HomeSkeleton({ variant = "tour" }) {
  const count = variant === "tour" ? 3 : 4;

  return (
    <div
      role="status"
      aria-label="Loading"
      className={`vt-skeleton-grid vt-skeleton-${variant}`}
    >
      {Array.from({ length: count }, (_, index) => (
        <div
          key={index}
          className="vt-skeleton-card"
          aria-hidden="true"
        >
          <div className="vt-skeleton-image vt-shimmer" />

          <div className="vt-skeleton-content">
            <div className="vt-skeleton-line vt-shimmer" />
            <div className="vt-skeleton-line short vt-shimmer" />

            {variant === "tour" && (
              <>
                <div className="vt-skeleton-line vt-shimmer" />
                <div className="vt-skeleton-button vt-shimmer" />
              </>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

export function ScrollTools() {
  const progressRef = useRef(null);
  const [showTop, setShowTop] = useState(false);
  const reduced = useReducedMotion();

  useEffect(() => {
    let frame = 0;

    function update() {
      frame = 0;

      const max = Math.max(
        1,
        document.documentElement.scrollHeight -
          window.innerHeight
      );

      const progress = Math.min(
        1,
        Math.max(0, window.scrollY / max)
      );

      if (progressRef.current) {
        progressRef.current.style.transform =
          `scaleX(${progress})`;
      }

      setShowTop(window.scrollY > 500);
    }

    function schedule() {
      if (!frame) {
        frame = requestAnimationFrame(update);
      }
    }

    update();

    window.addEventListener(
      "scroll", schedule, { passive: true }
    );

    window.addEventListener("resize", schedule);

    const observer = new ResizeObserver(schedule);
    observer.observe(document.body);

    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      observer.disconnect();

      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <>
      <div
        className="vt-scroll-progress"
        aria-hidden="true"
      >
        <div ref={progressRef} />
      </div>

      {showTop && (
        <button
          type="button"
          className="vt-back-top"
          aria-label="V\u1ec1 \u0111\u1ea7u trang"
          title="V\u1ec1 \u0111\u1ea7u trang"
          onClick={() => window.scrollTo({
            top: 0,
            behavior: reduced ? "auto" : "smooth"
          })}
        >
          <ArrowUp size={23} />
        </button>
      )}
    </>
  );
}
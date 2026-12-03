import {
  useEffect,
  useMemo,
  useRef,
  useState
} from "react";

import { Pause, Play } from "lucide-react";
import "./AutoCarousel.css";

const EMPTY = [];

function shuffle(items) {
  const result = [
    ...new Map(
      items.map(item => [item.id, item])
    ).values()
  ];

  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));

    [result[i], result[j]] = [
      result[j], result[i]
    ];
  }

  return result;
}

export default function AutoCarousel({
  items,
  renderItem,
  variant = "destination",
  direction = "left",
  speed = 36
}) {
  const source = Array.isArray(items) ? items : EMPTY;

  const ordered = useMemo(
    () => shuffle(source),
    [source]
  );

  const viewportRef = useRef(null);
  const trackRef = useRef(null);
  const groupRef = useRef(null);

  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(false);
  const [hidden, setHidden] = useState(document.hidden);
  const [duration, setDuration] = useState(120);
  const [canMove, setCanMove] = useState(false);

  useEffect(() => {
    const viewport = viewportRef.current;

    if (!viewport) return;

    const observer = new IntersectionObserver(
      entries => {
        setVisible(entries[0].isIntersecting);
      },
      { threshold: 0.01 }
    );

    observer.observe(viewport);

    return () => observer.disconnect();
  }, []);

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
    const group = groupRef.current;
    const viewport = viewportRef.current;

    if (!group || !viewport) return;

    function measure() {
      const width = group.getBoundingClientRect().width;
      const viewportWidth = viewport.clientWidth;

      setCanMove(width > viewportWidth);

      setDuration(
        Math.max(1, width / speed)
      );
    }

    measure();

    const observer = new ResizeObserver(measure);

    observer.observe(group);
    observer.observe(viewport);

    return () => observer.disconnect();
  }, [ordered, speed]);

  useEffect(() => {
    if (!trackRef.current) return;

    trackRef.current.style.animationPlayState =
      paused || hidden || !visible || !canMove
        ? "paused"
        : "running";
  }, [paused, hidden, visible, canMove]);

  if (!ordered.length) return null;

  return (
    <div
      className={`vt-carousel vt-carousel--${variant}`}
    >
      {canMove && (
        <div className="vt-carousel-toolbar">
          <button
            type="button"
            className="vt-carousel-pause"
            onClick={() => setPaused(value => !value)}
            aria-label={
              paused
                ? "Continue automatic scrolling"
                : "Pause automatic scrolling"
            }
          >
            {paused
              ? <Play size={15} />
              : <Pause size={15} />}
          </button>
        </div>
      )}

      <div
        ref={viewportRef}
        className="vt-carousel-viewport"
      >
        <div
          ref={trackRef}
          className={[
            "vt-carousel-track",
            canMove ? "vt-carousel-moving" : "",
            direction === "right"
              ? "vt-carousel-reverse"
              : ""
          ].join(" ")}
          style={{
            "--vt-duration": `${duration}s`
          }}
        >
          <div
            ref={groupRef}
            className="vt-carousel-group"
          >
            {ordered.map(item => (
              <div
                key={item.id}
                className="vt-carousel-item"
              >
                {renderItem(item)}
              </div>
            ))}
          </div>

          {canMove && (
            <div
              className="vt-carousel-group vt-carousel-copy"
              aria-hidden="true"
              ref={node => {
                if (!node) return;

                node.querySelectorAll(
                  "a, button, input, select, textarea, [tabindex]"
                ).forEach(element => {
                  element.setAttribute("tabindex", "-1");
                });
              }}
            >
              {ordered.map(item => (
                <div
                  key={`copy-${item.id}`}
                  className="vt-carousel-item"
                >
                  {renderItem(item)}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
import { useEffect, useRef, useState } from 'react';

const PAPER_W = 794; // A4 at 96dpi

// Shows the A4 page scaled down to fit the available width. The scale is purely visual:
// PDF export and print both use the page at its real size.
export default function InvoicePreview({ paperRef, children }) {
  const wrap = useRef(null);
  const inner = useRef(null);
  const [scale, setScale] = useState(1);
  const [height, setHeight] = useState(1123);

  useEffect(() => {
    const update = () => {
      setScale(Math.min(1, wrap.current.clientWidth / PAPER_W));
      setHeight(inner.current.offsetHeight);
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(wrap.current);
    ro.observe(inner.current);
    return () => ro.disconnect();
  }, []);

  return (
    <div className="scaler" ref={wrap} style={{ height: height * scale }}>
      <div
        className="scaler-inner"
        data-capture
        ref={(el) => {
          inner.current = el;
          if (paperRef) paperRef.current = el;
        }}
        style={{ width: PAPER_W, transform: `scale(${scale})` }}
      >
        {children}
      </div>
    </div>
  );
}

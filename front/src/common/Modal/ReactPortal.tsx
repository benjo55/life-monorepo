import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";

function createWrapperAndAppendToBody(wrapperId: string) {
  let element = document.getElementById(wrapperId);
  if (!element) {
    element = document.createElement("div");
    element.setAttribute("id", wrapperId);
    document.body.appendChild(element);
  }
  return element as HTMLDivElement;
}

function ReactPortal({
  children,
  wrapperId = "react-portal-wrapper",
}: {
  children: React.ReactNode;
  wrapperId: string;
}) {
  const [wrapperElement, setWrapperElement] = useState<HTMLDivElement | null>(
    null,
  );

  useEffect(() => {
    const element = createWrapperAndAppendToBody(wrapperId);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setWrapperElement(element);
  }, [wrapperId]);

  return wrapperElement ? createPortal(children, wrapperElement) : null;
}

export default ReactPortal;

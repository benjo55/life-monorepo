import { Box, Button } from "@chakra-ui/react";
import React, { useEffect, useRef } from "react";
import { CSSTransition } from "react-transition-group";
import ReactPortal from "./ReactPortal";
import "./modalStyles.css";

const useOnEscapeClick = (callback: () => void, active: boolean) => {
  useEffect(() => {
    if (!active) return;

    const closeOnEscapeKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") callback();
    };

    document.addEventListener("keydown", closeOnEscapeKey);

    return () => {
      document.removeEventListener("keydown", closeOnEscapeKey);
    };
  }, [callback, active]);
};

function Modal({
  title,
  children,
  isOpen,
  handleClose,
}: {
  title: string;
  children: React.ReactNode;
  isOpen: boolean;
  handleClose: () => void;
}) {
  useOnEscapeClick(handleClose, isOpen);
  const nodeRef = useRef<HTMLDivElement>(null);

  return (
    <ReactPortal wrapperId="react-portal-modal-container">
      <CSSTransition
        in={isOpen}
        timeout={300}
        unmountOnExit
        classNames="modal"
        nodeRef={nodeRef}
      >
        <Box className="modal-overlay">
          <Box
            className="modal-content"
            width="100%"
            height="100%"
            ref={nodeRef}
          >
            <Button onClick={handleClose} className="close-btn">
              {title}
            </Button>
            <Box>{children}</Box>
          </Box>
        </Box>
      </CSSTransition>
    </ReactPortal>
  );
}

export default Modal;

import React, { useState } from "react";
import {
  useFloating,
  autoUpdate,
  offset,
  flip,
  shift,
  useClick,
  useDismiss,
  useRole,
  useInteractions,
  FloatingFocusManager,
  Placement,
} from "@floating-ui/react";

interface PopoverProps {
  renderTrigger: (props: Record<string, any>) => React.ReactNode;
  content: React.ReactNode;
  placement?: Placement;
}

export default function Popover({
  renderTrigger,
  content,
  placement = "right-start",
}: PopoverProps) {
  const [isOpen, setIsOpen] = useState(false);

  const { refs, floatingStyles, context } = useFloating({
    open: isOpen,
    onOpenChange: setIsOpen,
    placement,
    whileElementsMounted: autoUpdate,
    middleware: [
      offset(10),
      flip({ fallbackAxisSideDirection: "end" }),
      shift(),
    ],
  });

  const click = useClick(context);
  const dismiss = useDismiss(context);
  const role = useRole(context);

  const { getReferenceProps, getFloatingProps } = useInteractions([
    click,
    dismiss,
    role,
  ]);

  return (
    <>
      {renderTrigger({
        ref: refs.setReference,
        ...getReferenceProps(),
        "data-state": isOpen ? "open" : "closed",
      })}
      {isOpen && (
        <FloatingFocusManager context={context} modal={false}>
          <div
            ref={refs.setFloating}
            style={{
              ...floatingStyles,
              zIndex: 100,
              background: "white",
              border: "1px solid #eee",
              borderRadius: "8px",
              boxShadow: "0 4px 20px rgba(0,0,0,0.15)",
              padding: "16px",
              maxWidth: "320px",
              maxHeight: "80vh",
              overflowY: "auto",
              outline: "none",
            }}
            {...getFloatingProps()}
          >
            {content}
          </div>
        </FloatingFocusManager>
      )}
    </>
  );
}

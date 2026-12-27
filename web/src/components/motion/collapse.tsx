"use client";

import { motion, useIsPresent } from "framer-motion";

const shut = { opacity: 0, height: 0 };

interface CollapseProps extends Omit<React.ComponentProps<typeof motion.div>, "initial" | "animate" | "exit" | "inert"> {
  as?: "div" | "li";
}

/** Opens into place and folds away. Use inside AnimatePresence. */
export function Collapse({ as = "div", children, ...props }: CollapseProps) {
  // While it folds away it is already gone: no focus, clicks or screen reader.
  const present = useIsPresent();
  const Element = motion[as] as typeof motion.div;
  return (
    <Element
      initial={shut}
      animate={{ opacity: 1, height: "auto" }}
      exit={{ ...shut, transition: { duration: 0.18, ease: "easeOut" } }}
      style={{ overflow: "hidden" }}
      inert={!present}
      {...props}
    >
      {children}
    </Element>
  );
}

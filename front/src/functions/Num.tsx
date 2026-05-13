import React from "react";

export const Num = ({
  children,
  ...props
}: { children: React.ReactNode } & React.HTMLAttributes<HTMLSpanElement>) => (
  <span className="num" data-num {...props}>
    {children}
  </span>
);
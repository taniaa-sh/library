"use client";

import React from "react";

interface BackgroundWrapperProps {
  children: React.ReactNode;
}

const BackgroundWrapper: React.FC<BackgroundWrapperProps> = ({ children }) => {
  const bgColor = "bg-black dark:bg-gray-200";

  return <div className={`${bgColor} min-h-screen`}>{children}</div>;
};

export default BackgroundWrapper;

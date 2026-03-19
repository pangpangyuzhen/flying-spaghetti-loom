import "./globals.css";
import type { ReactNode } from "react";

export const metadata = {
  title: "Flying Spaghetti Loom",
  description: "不完全信息下的事件推演系统"
};

export default function RootLayout({
  children
}: {
  children: ReactNode;
}) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}

import "./globals.css";
import type { ReactNode } from "react";

export const metadata = {
  title: "飞天意大利面神的织布机",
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

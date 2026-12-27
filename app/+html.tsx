import { ScrollViewStyleReset } from "expo-router/html";
import type { PropsWithChildren } from "react";

export default function Root({ children }: PropsWithChildren) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1, maximum-scale=1, viewport-fit=cover"
        />
        <ScrollViewStyleReset />
        <style>{`
          html, body {
            width: 100%;
            height: 100%;
            min-height: 100%;
            margin: 0;
            padding: 0;
            overflow: hidden;
          }
          body {
            position: fixed;
            inset: 0;
            overscroll-behavior: none;
            -webkit-text-size-adjust: 100%;
            touch-action: pan-y;
          }
          #root {
            display: flex;
            width: 100%;
            height: 100%;
            min-height: 0;
            overflow: hidden;
            touch-action: pan-y;
          }
          input, textarea, [contenteditable="true"] {
            pointer-events: auto !important;
            user-select: text !important;
            -webkit-user-select: text !important;
            touch-action: auto !important;
          }
        `}</style>
      </head>
      <body>{children}</body>
    </html>
  );
}

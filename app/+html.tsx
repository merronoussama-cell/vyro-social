import { ScrollViewStyleReset } from "expo-router/html";
import type { PropsWithChildren } from "react";

export default function Root({ children }: PropsWithChildren) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1, viewport-fit=cover"
        />
        <ScrollViewStyleReset />
        <style>{`
          html, body, #root {
            width: 100%;
            height: 100%;
            min-height: 0;
            margin: 0;
            padding: 0;
          }
          body {
            overflow: hidden;
            position: relative;
            overscroll-behavior: none;
            -webkit-text-size-adjust: 100%;
          }
          #root {
            display: flex;
            overflow: hidden;
          }
          input, textarea, [contenteditable="true"] {
            pointer-events: auto !important;
            user-select: text !important;
            -webkit-user-select: text !important;
            touch-action: manipulation !important;
            font-size: 16px;
          }
          button, [role="button"] {
            touch-action: manipulation;
          }
        `}</style>
      </head>
      <body>{children}</body>
    </html>
  );
}

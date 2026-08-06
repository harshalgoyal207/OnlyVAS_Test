"use client";

import { QRCodeCanvas } from "qrcode.react";

export function QRCode({ url }: { url: string }) {
  return (
    <QRCodeCanvas 
      value={url} 
      size={200}
      bgColor={"#ffffff"}
      fgColor={"#0a192f"} // brand-navy
      level={"Q"}
      includeMargin={true}
    />
  );
}

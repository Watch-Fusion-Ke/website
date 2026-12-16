"use client";

import { useEffect } from "react";
import { trackWhatsAppLinks } from "@/lib/whatsappTracking";

// Draws nothing. Once the page is interactive it counts clicks on WhatsApp links for Tag Manager (see whatsappTracking.ts).
const WhatsAppClickTracker = () => {
  useEffect(() => trackWhatsAppLinks(document, window as unknown as { dataLayer?: unknown[] }), []);
  return null;
};

export default WhatsAppClickTracker;

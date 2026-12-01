"use client";

import { useEffect, useState } from "react";
import { FONT } from "@/lib/config";
import AnnouncementBar from "./AnnouncementBar";
import ExitIntentPopup from "./ExitIntentPopup";
import Footer from "./Footer";
import Header from "./Header";
import LiveOrderPopup from "./LiveOrderPopup";
import OrderModal from "./OrderModal";
import ProductSection from "./ProductSection";
import SpinDiscount from "./SpinDiscount";

export default function LandingPage() {
  const [orderOpen, setOrderOpen] = useState(false);
  const [bannerUrl, setBannerUrl] = useState<string | undefined>();

  useEffect(() => {
    const open = () => setOrderOpen(true);
    window.addEventListener("openOrderModal", open);
    return () => window.removeEventListener("openOrderModal", open);
  }, []);

  useEffect(() => {
    fetch("/api/public/settings")
      .then((r) => r.json())
      .then((s) => {
        if (s.popup_banner_url) setBannerUrl(s.popup_banner_url);
      })
      .catch(() => {});
  }, []);

  return (
    <div style={{ fontFamily: FONT, overflowX: "hidden" }}>
      <AnnouncementBar />
      <Header />
      <main>
        <ProductSection />
        <SpinDiscount />
        <div id="order-form" />
      </main>
      <Footer />
      <OrderModal open={orderOpen} onClose={() => setOrderOpen(false)} bannerUrl={bannerUrl} />
      <LiveOrderPopup />
      <ExitIntentPopup />
    </div>
  );
}

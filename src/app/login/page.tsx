"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, ArrowRight, KeyRound, Mail } from "lucide-react";
import { toast } from "sonner";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";

function CreatorLoginInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextParam = searchParams.get("next");

  const [email, setEmail] = React.useState("");
  const [pin, setPin] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [isLocalPreview, setIsLocalPreview] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);

  React.useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => setIsLocalPreview(Boolean(d.isLocalPreview)))
      .catch(() => null);
  }, []);

  async function handlePinLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/auth/creator-pin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, pin }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Invalid email or Campaign PIN.");
        return;
      }
      const unlockedCount = data.unlockedCampaigns?.length || 1;
      toast.success(
        unlockedCount > 1
          ? `Signed in — ${unlockedCount} assigned campaigns unlocked`
          : `Signed in to ${data.unlockedCampaigns?.[0]?.title || "your campaign"}`
      );
      const target = nextParam?.startsWith("/creator") ? nextParam : "/creator";
      router.replace(target);
    } catch {
      setErrorMsg("Unable to reach authentication server.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative min-h-[100dvh] bg-[#111010] text-white flex flex-col items-center justify-center p-5 sm:p-8 overflow-hidden">
      {/* Subtle atmospheric photography backdrop matching the main website */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <Image
          src="/images/work-coffee.jpg"
          alt=""
          fill
          sizes="100vw"
          priority
          className="object-cover opacity-[0.22] scale-[1.03]"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#111010]/80 via-[#111010]/72 to-[#111010]/94" />
      </div>

      {/* Subtle top-left back link */}
      <div className="relative z-10 w-full max-w-[440px] mb-5 flex items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.16em] text-white/60 hover:text-white transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
          Back to website
        </Link>
        <span className="text-[10px] uppercase tracking-[0.18em] text-[#D4BE9F]">
          Creator Portal
        </span>
      </div>

      {/* Single centered alabaster-white card */}
      <div className="relative z-10 w-full max-w-[440px] rounded-[12px] border border-[#E6E1D9] bg-[#FFFFFF] text-[#111010] p-7 sm:p-9 shadow-[0_24px_60px_rgba(0,0,0,0.45)] animate-enter">
        <div className="flex flex-col items-center text-center pb-6 border-b border-[#F0ECE5]">
          <BrandLogo variant="image" theme="light" size="md" showTagline href="/" />
        </div>

        <div className="mt-6 text-center space-y-1.5">
          <p className="text-[10.5px] uppercase tracking-[0.2em] text-[#9A7B5C] font-medium">
            PIN Access
          </p>
          <h1 className="font-display font-light text-2xl sm:text-[28px] leading-tight tracking-[-0.025em] text-[#111010]">
            Open your assigned campaign
          </h1>
          <p className="text-xs sm:text-[13px] text-[#68625B] leading-relaxed">
            No passwords or OTPs needed. Enter your email and the Campaign PIN shared by your
            producer.
          </p>
        </div>

        {errorMsg ? (
          <div
            role="alert"
            className="mt-5 rounded-[6px] border border-[#DFC9C4] bg-[#F4ECEA] px-4 py-3 text-xs leading-relaxed text-[#703932]"
          >
            {errorMsg}
          </div>
        ) : null}

        <form onSubmit={handlePinLogin} className="mt-6 space-y-4">
          <div>
            <Label htmlFor="creator-email">Email address</Label>
            <div className="relative">
              <Mail
                className="h-4 w-4 text-[#857E76] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                strokeWidth={1.5}
              />
              <Input
                id="creator-email"
                type="email"
                required
                autoComplete="email"
                placeholder="you@creator.in"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="pl-9"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="creator-pin">Campaign PIN (4–8 digits)</Label>
            <div className="relative">
              <KeyRound
                className="h-4 w-4 text-[#857E76] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                strokeWidth={1.5}
              />
              <Input
                id="creator-pin"
                type="text"
                inputMode="numeric"
                pattern="\d{4,8}"
                maxLength={8}
                required
                autoComplete="one-time-code"
                placeholder="482910"
                value={pin}
                onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))}
                className="pl-9 text-base tracking-[0.25em] tabular-nums"
              />
            </div>
            <p className="mt-1.5 text-[11px] text-[#68625B] leading-relaxed">
              Multiple campaigns? Sign in with any active PIN, then unlock additional PINs
              inside your portal.
            </p>
          </div>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            className="w-full rounded-full mt-1"
            disabled={loading}
          >
            {loading ? "Verifying PIN..." : "Access Campaign"}
            <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
          </Button>
        </form>

        <p className="mt-6 pt-5 border-t border-[#F0ECE5] text-xs text-[#68625B] text-center leading-relaxed">
          Lost your PIN? Contact your Fosters Media producer. Not on our roster yet?{" "}
          <Link
            href="/creators"
            className="text-[#111010] font-medium underline underline-offset-4 hover:text-[#9A7B5C] transition-colors"
          >
            Apply as a creator
          </Link>
        </p>

        {isLocalPreview ? (
          <div className="mt-5 rounded-[6px] border border-[#E6E1D9] bg-[#FAF8F5] p-3.5 text-[11px] text-[#4A4540] space-y-1">
            <div className="uppercase tracking-[0.14em] text-[10px] font-semibold text-[#9A7B5C]">
              Local Preview PINs
            </div>
            <div className="tabular-nums">
              meera@creator.in · Kora: 482910 · Vana: 739204
            </div>
            <div className="tabular-nums">siddharth@creator.in · Kora: 519302</div>
          </div>
        ) : null}
      </div>

      <p className="relative z-10 mt-6 text-[11px] text-white/45 text-center max-w-sm">
        Each Campaign PIN grants access only to its assigned campaign, visits, and settlements.
      </p>
    </div>
  );
}

export default function CreatorLoginPage() {
  return (
    <React.Suspense fallback={<div className="min-h-[100dvh] bg-[#111010]" />}>
      <CreatorLoginInner />
    </React.Suspense>
  );
}

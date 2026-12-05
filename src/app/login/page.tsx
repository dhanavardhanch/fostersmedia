"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, KeyRound, Mail } from "lucide-react";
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
    <div className="min-h-screen grid lg:grid-cols-12 bg-[#F7F3EC]">
      {/* Left editorial panel */}
      <div className="paper-grain hidden lg:flex lg:col-span-5 flex-col justify-between bg-[#0E0C0B] text-[#F7F3EC] p-12 border-r border-[#2A221C]">
        <BrandLogo variant="image" theme="dark" size="md" showTagline href="/" />
        <div className="space-y-7 max-w-md">
          <div className="inline-block bg-[#F7F3EC] p-3.5 rounded-[3px] border border-[#3E332B]">
            <Image
              src="/brand/logo.png"
              alt="Fosters Media emblem"
              width={136}
              height={136}
              className="w-28 h-28 object-contain mix-blend-multiply"
              priority
            />
          </div>
          <h1 className="font-display font-medium text-4xl leading-[1.06] tracking-[-0.035em]">
            One email. Your campaign PIN.{" "}
            <span className="font-editorial italic font-normal text-[1.08em]">
              Straight to your brief.
            </span>
          </h1>
          <p className="text-sm leading-relaxed text-[#A99D91]">
            No passwords, email OTPs, or authenticator apps needed. When a Fosters Media
            producer assigns you to a campaign, you receive a private numeric PIN that
            unlocks that campaign&apos;s visits, proof uploads, and INR payouts.
          </p>
        </div>
        <div className="pt-8 border-t border-[#2A221C] flex items-center justify-between text-xs text-[#A99D91] font-mono">
          <span>FOSTERS MEDIA · CREATOR PORTAL</span>
          <span>PIN ACCESS</span>
        </div>
      </div>

      {/* Right auth form */}
      <div className="lg:col-span-7 flex flex-col justify-between p-5 sm:p-12">
        <div className="flex items-center justify-between">
          <div className="lg:hidden">
            <BrandLogo variant="image" theme="light" size="sm" href="/" />
          </div>
          <Link
            href="/"
            className="text-xs uppercase tracking-[0.12em] text-[#65594F] hover:text-[#0E0C0B] ml-auto"
          >
            Back to website
          </Link>
        </div>

        <div className="w-full max-w-md mx-auto my-10 sm:my-12 animate-enter">
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#8A5A3C]">
            Creator Access
          </p>
          <h2 className="mt-2 font-display text-3xl tracking-[-0.03em] text-[#0E0C0B]">
            Open your assigned campaign
          </h2>
          <p className="mt-2 text-sm text-[#6B5F55]">
            Enter the email registered on your account and the Campaign PIN given to you
            when you were assigned.
          </p>

          {errorMsg ? (
            <div
              role="alert"
              className="mt-6 rounded-[2px] border border-[#DAC6C0] bg-[#F2EAE7] px-4 py-3 text-xs leading-relaxed text-[#6B3A31]"
            >
              {errorMsg}
            </div>
          ) : null}

          <form onSubmit={handlePinLogin} className="mt-7 space-y-4">
            <div>
              <Label htmlFor="creator-email">Email address</Label>
              <div className="relative">
                <Mail className="h-4 w-4 text-[#8E8276] absolute left-3 top-3" strokeWidth={1.5} />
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
                  className="h-4 w-4 text-[#8E8276] absolute left-3 top-3"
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
                  className="pl-9 font-mono text-base tracking-[0.25em]"
                />
              </div>
              <p className="mt-1.5 text-[11px] text-[#6B5F55]">
                Assigned to more than one campaign? Sign in with any active PIN, then add
                additional PINs inside your portal.
              </p>
            </div>

            <Button type="submit" variant="primary" size="lg" className="w-full" disabled={loading}>
              {loading ? "Verifying PIN..." : "Access Campaign"}
              <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
            </Button>
          </form>

          <p className="mt-8 text-xs text-[#6B5F55] text-center">
            Lost your PIN? Contact your Fosters Media producer. Not on our roster yet?{" "}
            <Link
              href="/creators"
              className="text-[#0E0C0B] underline underline-offset-4 hover:text-[#8A5A3C]"
            >
              Apply as a creator
            </Link>
          </p>

          {isLocalPreview ? (
            <div className="mt-8 border border-[#DFD7CA] bg-[#EFE9DF]/70 p-3.5 rounded-[2px] text-[11px] text-[#4E433B] font-mono space-y-1">
              <div className="uppercase tracking-[0.12em] text-[#8A5A3C]">
                Local Preview PINs
              </div>
              <div>meera@creator.in · Kora PIN: 482910 · Vana PIN: 739204</div>
              <div>siddharth@creator.in · Kora PIN: 519302</div>
            </div>
          ) : null}
        </div>

        <p className="text-[11px] text-[#8E8276] text-center">
          Each Campaign PIN grants access only to its assigned campaign, visits, and settlements.
        </p>
      </div>
    </div>
  );
}

export default function CreatorLoginPage() {
  return (
    <React.Suspense fallback={<div className="min-h-screen bg-[#F7F3EC]" />}>
      <CreatorLoginInner />
    </React.Suspense>
  );
}

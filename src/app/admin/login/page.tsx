"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Lock, Mail } from "lucide-react";
import { toast } from "sonner";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const [isLocalPreview, setIsLocalPreview] = React.useState(false);

  React.useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => setIsLocalPreview(Boolean(d.isLocalPreview)))
      .catch(() => null);
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Invalid administrator credentials.");
        return;
      }
      toast.success("Signed in to Admin Console");
      router.replace(data.redirectTo || "/admin");
    } catch {
      setErrorMsg("Network error while signing in.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative min-h-[100dvh] bg-[#111010] text-white flex flex-col items-center justify-center p-5 sm:p-8 overflow-hidden">
      {/* Subtle atmospheric photography backdrop matching /login and the main website */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <Image
          src="/images/work-event.jpg"
          alt=""
          fill
          sizes="100vw"
          priority
          className="object-cover opacity-[0.16] scale-[1.03]"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#111010]/85 via-[#111010]/82 to-[#111010]/96" />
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
          Admin Desk
        </span>
      </div>

      {/* Single centered obsidian card */}
      <div className="relative z-10 w-full max-w-[440px] rounded-[12px] border border-[#2A2724] bg-[#181615]/95 backdrop-blur-md p-7 sm:p-9 shadow-[0_24px_60px_rgba(0,0,0,0.55)] animate-enter">
        <div className="flex flex-col items-center text-center pb-6 border-b border-[#292623]">
          <BrandLogo variant="image" theme="dark" size="md" showTagline href="/" />
        </div>

        <div className="mt-6 text-center space-y-1.5">
          <p className="text-[10.5px] uppercase tracking-[0.2em] text-[#D4BE9F] font-medium">
            Producer Access
          </p>
          <h1 className="font-display font-light text-2xl sm:text-[28px] leading-tight tracking-[-0.025em] text-white">
            Producer Sign-In
          </h1>
          <p className="text-xs sm:text-[13px] text-[#A9A29A] leading-relaxed">
            Restricted console for Fosters Media producers and finance administrators.
          </p>
        </div>

        {errorMsg ? (
          <div
            role="alert"
            className="mt-5 rounded-[6px] border border-[#703932] bg-[#2B1815] px-4 py-3 text-xs text-[#F2D5CE]"
          >
            {errorMsg}
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <Label htmlFor="admin-email" className="text-[#C7C1BA]">
              Admin Email
            </Label>
            <div className="relative">
              <Mail
                className="h-4 w-4 text-[#7D766F] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                strokeWidth={1.5}
              />
              <Input
                id="admin-email"
                type="email"
                required
                autoComplete="email"
                placeholder="arjun@fostersmedia.in"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="pl-9 bg-[#111010] border-[#2E2A27] text-[#FAF8F5] placeholder:text-[#68625B] focus-visible:border-[#9A7B5C] focus-visible:ring-[#9A7B5C]/30"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="admin-password" className="text-[#C7C1BA]">
              Password
            </Label>
            <div className="relative">
              <Lock
                className="h-4 w-4 text-[#7D766F] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                strokeWidth={1.5}
              />
              <Input
                id="admin-password"
                type="password"
                required
                autoComplete="current-password"
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="pl-9 bg-[#111010] border-[#2E2A27] text-[#FAF8F5] placeholder:text-[#68625B] focus-visible:border-[#9A7B5C] focus-visible:ring-[#9A7B5C]/30"
              />
            </div>
          </div>

          <Button
            type="submit"
            variant="accent"
            size="lg"
            className="w-full rounded-full mt-2"
            disabled={loading}
          >
            {loading ? "Signing in..." : "Sign in"}
            <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
          </Button>
        </form>

        <div className="mt-6 pt-5 border-t border-[#292623] flex items-center justify-center gap-2 text-[11px] text-[#8F8880]">
          <Lock className="h-3.5 w-3.5 text-[#9A7B5C] shrink-0" strokeWidth={1.5} />
          <span>Every admin action is recorded in the audit ledger.</span>
        </div>

        {isLocalPreview ? (
          <div className="mt-5 rounded-[6px] border border-[#292623] bg-[#111010] p-3 text-[11px] text-[#A9A29A] text-center">
            Local preview: arjun@fostersmedia.in / FostersAdmin#2026
          </div>
        ) : null}
      </div>
    </div>
  );
}

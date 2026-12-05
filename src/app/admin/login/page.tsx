"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Lock } from "lucide-react";
import { toast } from "sonner";
import { TvMark } from "@/components/brand/TvMark";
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
    <div className="min-h-screen bg-[#0E0C0B] text-[#F7F3EC] flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-md border border-[#2C241E] bg-[#14110F] p-8 sm:p-10 rounded-[2px] animate-enter">
        <div className="flex items-center justify-between pb-6 border-b border-[#2C241E]">
          <div className="flex items-center gap-2.5">
            <TvMark size={28} className="text-[#F7F3EC]" />
            <span className="font-display text-lg tracking-[-0.02em]">fosters media</span>
          </div>
          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#A99D91] border border-[#2C241E] px-2 py-0.5">
            Admin Console
          </span>
        </div>

        <div className="mt-7">
          <h1 className="font-display text-2xl tracking-[-0.02em]">Producer Sign-In</h1>
          <p className="mt-1.5 text-xs text-[#A99D91] leading-relaxed">
            Restricted access for Fosters Media producers and finance administrators.
          </p>
        </div>

        {errorMsg ? (
          <div
            role="alert"
            className="mt-5 rounded-[2px] border border-[#6B3A31] bg-[#2B1815] px-4 py-3 text-xs text-[#F2D5CE]"
          >
            {errorMsg}
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <Label htmlFor="admin-email" className="text-[#C7BBB0]">
              Admin Email
            </Label>
            <Input
              id="admin-email"
              type="email"
              required
              autoComplete="email"
              placeholder="arjun@fostersmedia.in"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="bg-[#0E0C0B] border-[#332A23] text-[#F7F3EC] placeholder:text-[#6B5F55] focus-visible:border-[#8A5A3C]"
            />
          </div>

          <div>
            <Label htmlFor="admin-password" className="text-[#C7BBB0]">
              Password
            </Label>
            <Input
              id="admin-password"
              type="password"
              required
              autoComplete="current-password"
              placeholder="Enter password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="bg-[#0E0C0B] border-[#332A23] text-[#F7F3EC] placeholder:text-[#6B5F55] focus-visible:border-[#8A5A3C]"
            />
          </div>

          <Button
            type="submit"
            variant="accent"
            size="lg"
            className="w-full mt-2"
            disabled={loading}
          >
            {loading ? "Signing in..." : "Sign in"}
            <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
          </Button>
        </form>

        <div className="mt-6 pt-5 border-t border-[#2C241E] flex items-center gap-2 text-[11px] text-[#8E8276]">
          <Lock className="h-3.5 w-3.5 text-[#8A5A3C]" strokeWidth={1.5} />
          <span>Every admin action is recorded in the immutable audit ledger.</span>
        </div>

        {isLocalPreview ? (
          <div className="mt-5 border border-[#2C241E] bg-[#0E0C0B] p-3 text-[11px] font-mono text-[#A99D91]">
            Local preview admin: arjun@fostersmedia.in / FostersAdmin#2026
          </div>
        ) : null}
      </div>
    </div>
  );
}

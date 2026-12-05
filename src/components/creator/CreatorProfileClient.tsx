"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Save, LogOut } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { maskAccountNumber, maskPan } from "@/lib/utils";
import type { InfluencerWithProfile } from "@/types/database";

interface PayoutState {
  account_holder: string;
  bank_name: string;
  account_number: string;
  ifsc: string;
  upi_id: string;
  pan: string;
  verified: boolean;
}

export function CreatorProfileClient({
  influencer,
  initialPayout,
}: {
  influencer: InfluencerWithProfile;
  initialPayout: PayoutState | null;
}) {
  const router = useRouter();
  const [savingProfile, setSavingProfile] = React.useState(false);
  const [profileForm, setProfileForm] = React.useState({
    full_name: influencer.profile.full_name,
    phone: influencer.profile.phone,
    handle_instagram: influencer.handle_instagram,
    handle_youtube: influencer.handle_youtube,
    city: influencer.city,
    state: influencer.state,
    bio: influencer.bio,
  });

  const [editingPayout, setEditingPayout] = React.useState(false);
  const [payoutForm, setPayoutForm] = React.useState<PayoutState>(
    initialPayout || {
      account_holder: influencer.profile.full_name,
      bank_name: "",
      account_number: "",
      ifsc: "",
      upi_id: "",
      pan: "",
      verified: false,
    }
  );
  const [savingPayout, setSavingPayout] = React.useState(false);

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await fetch("/api/creator/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profileForm),
      });
      if (res.ok) {
        toast.success("Profile updated");
        router.refresh();
      } else {
        toast.error("Could not update profile.");
      }
    } finally {
      setSavingProfile(false);
    }
  }

  async function savePayout(e: React.FormEvent) {
    e.preventDefault();
    setSavingPayout(true);
    try {
      const res = await fetch("/api/creator/payout", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payoutForm),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Invalid payout details.");
        return;
      }
      if (data.payout) setPayoutForm(data.payout);
      setEditingPayout(false);
      toast.success("Encrypted payout details saved");
      router.refresh();
    } finally {
      setSavingPayout(false);
    }
  }

  async function logoutEverywhere() {
    await fetch("/api/auth/logout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ everywhere: true }),
    });
    toast.success("Signed out across all devices");
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="pb-3 border-b border-[#DFD7CA]">
        <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#8A5A3C]">
          Account &amp; Payouts
        </p>
        <h1 className="mt-1 font-display text-3xl tracking-[-0.03em] text-[#0E0C0B]">
          Profile
        </h1>
      </div>

      {/* 1. Personal & Social Details */}
      <Card>
        <CardHeader>
          <CardTitle>Personal &amp; Social Handles</CardTitle>
          <CardDescription>Registered login email: {influencer.profile.email}</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={saveProfile} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <Label>Full Name</Label>
                <Input
                  value={profileForm.full_name}
                  onChange={(e) => setProfileForm({ ...profileForm, full_name: e.target.value })}
                />
              </div>
              <div>
                <Label>Phone</Label>
                <Input
                  value={profileForm.phone}
                  onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                />
              </div>
              <div>
                <Label>Instagram Handle</Label>
                <Input
                  value={profileForm.handle_instagram}
                  onChange={(e) =>
                    setProfileForm({ ...profileForm, handle_instagram: e.target.value })
                  }
                />
              </div>
              <div>
                <Label>YouTube Channel</Label>
                <Input
                  value={profileForm.handle_youtube}
                  onChange={(e) =>
                    setProfileForm({ ...profileForm, handle_youtube: e.target.value })
                  }
                />
              </div>
              <div>
                <Label>City</Label>
                <Input
                  value={profileForm.city}
                  onChange={(e) => setProfileForm({ ...profileForm, city: e.target.value })}
                />
              </div>
              <div>
                <Label>State</Label>
                <Input
                  value={profileForm.state}
                  onChange={(e) => setProfileForm({ ...profileForm, state: e.target.value })}
                />
              </div>
            </div>
            <div>
              <Label>Bio</Label>
              <Textarea
                rows={2}
                value={profileForm.bio}
                onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
              />
            </div>
            <Button type="submit" variant="primary" size="sm" disabled={savingProfile}>
              <Save className="h-3.5 w-3.5" /> {savingProfile ? "Saving..." : "Save Profile"}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* 2. Encrypted Payout Details (Direct toggle — no MFA required) */}
      <Card>
        <CardHeader className="flex-row items-center justify-between space-y-0">
          <div>
            <CardTitle>Payout Details (AES-256-GCM Encrypted)</CardTitle>
            <CardDescription>
              Used by Fosters Media finance for UPI / NEFT settlements and TDS records.
            </CardDescription>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setEditingPayout((v) => !v)}
          >
            {editingPayout ? (
              <>
                <EyeOff className="h-3.5 w-3.5" /> Hide / Cancel
              </>
            ) : (
              <>
                <Eye className="h-3.5 w-3.5" /> Reveal &amp; Edit
              </>
            )}
          </Button>
        </CardHeader>
        <CardContent>
          {!editingPayout ? (
            <div className="border border-[#DFD7CA] bg-[#FAF7F2] p-4 rounded-[2px] text-xs space-y-1.5">
              <div className="flex justify-between">
                <span className="text-[#6B5F55]">Bank</span>
                <span className="font-mono">{payoutForm.bank_name || "Not set"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6B5F55]">Account Number</span>
                <span className="font-mono">{maskAccountNumber(payoutForm.account_number)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6B5F55]">IFSC</span>
                <span className="font-mono">{payoutForm.ifsc || "Not set"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6B5F55]">UPI ID</span>
                <span className="font-mono">{payoutForm.upi_id || "Not set"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6B5F55]">PAN</span>
                <span className="font-mono">{maskPan(payoutForm.pan)}</span>
              </div>
            </div>
          ) : (
            <form onSubmit={savePayout} className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <Label>Account Holder Name *</Label>
                  <Input
                    required
                    value={payoutForm.account_holder}
                    onChange={(e) =>
                      setPayoutForm({ ...payoutForm, account_holder: e.target.value })
                    }
                  />
                </div>
                <div>
                  <Label>Bank Name *</Label>
                  <Input
                    required
                    value={payoutForm.bank_name}
                    onChange={(e) => setPayoutForm({ ...payoutForm, bank_name: e.target.value })}
                  />
                </div>
                <div>
                  <Label>Bank Account Number *</Label>
                  <Input
                    required
                    value={payoutForm.account_number}
                    onChange={(e) =>
                      setPayoutForm({ ...payoutForm, account_number: e.target.value })
                    }
                  />
                </div>
                <div>
                  <Label>IFSC Code *</Label>
                  <Input
                    required
                    placeholder="HDFC0000240"
                    value={payoutForm.ifsc}
                    onChange={(e) => setPayoutForm({ ...payoutForm, ifsc: e.target.value })}
                  />
                </div>
                <div>
                  <Label>UPI ID</Label>
                  <Input
                    placeholder="name@hdfcbank"
                    value={payoutForm.upi_id}
                    onChange={(e) => setPayoutForm({ ...payoutForm, upi_id: e.target.value })}
                  />
                </div>
                <div>
                  <Label>PAN (for TDS) *</Label>
                  <Input
                    required
                    placeholder="ABCDE1234F"
                    value={payoutForm.pan}
                    onChange={(e) => setPayoutForm({ ...payoutForm, pan: e.target.value })}
                  />
                </div>
              </div>
              <Button type="submit" variant="primary" size="sm" disabled={savingPayout}>
                <Save className="h-3.5 w-3.5" />{" "}
                {savingPayout ? "Encrypting & Saving..." : "Save Payout Details"}
              </Button>
            </form>
          )}
        </CardContent>
      </Card>

      {/* 3. Session Control */}
      <Card>
        <CardHeader>
          <CardTitle>Session Access</CardTitle>
          <CardDescription>
            Creator access uses your registered email and per-campaign PINs. Need a PIN reset? Contact your producer.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button type="button" variant="outline" size="sm" onClick={logoutEverywhere}>
            <LogOut className="h-3.5 w-3.5" /> Sign Out of All Devices
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

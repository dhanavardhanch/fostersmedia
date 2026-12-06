"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, ArrowLeft, ArrowRight, Check, Plus, RefreshCw, Search, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Textarea } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { formatCompactCount, formatINR } from "@/lib/utils";
import type { Brand, CampaignStatus, InfluencerWithProfile } from "@/types/database";

interface SelectedAssignment {
  influencer: InfluencerWithProfile;
  agreed_fee: number;
  assigned_visits: number;
  access_pin: string;
  deliverables: string;
  default_location: string;
}

function randomSixDigitPin(): string {
  return String(Math.floor(100000 + Math.random() * 900000));
}

export function CampaignWizardClient({
  initialBrands,
  influencers,
}: {
  initialBrands: Brand[];
  influencers: InfluencerWithProfile[];
}) {
  const router = useRouter();
  const [step, setStep] = React.useState<1 | 2 | 3>(1);
  const [brands, setBrands] = React.useState<Brand[]>(initialBrands);
  const [newBrandOpen, setNewBrandOpen] = React.useState(false);
  const [newBrandName, setNewBrandName] = React.useState("");
  const [newBrandIndustry, setNewBrandIndustry] = React.useState("");

  // Step 1: Details
  const [brandId, setBrandId] = React.useState(initialBrands[0]?.id || "");
  const [title, setTitle] = React.useState("");
  const [objective, setObjective] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [deliverablesSummary, setDeliverablesSummary] = React.useState(
    "2 store visits, 1 Reel + 3 tagged Story frames per visit (min 3 proofs each)."
  );
  const [startDate, setStartDate] = React.useState("2026-12-10");
  const [endDate, setEndDate] = React.useState("2027-01-20");
  const [totalBudget, setTotalBudget] = React.useState("500000");
  const [status, setStatus] = React.useState<CampaignStatus>("active");

  // Step 2: Influencer Assignments
  const [search, setSearch] = React.useState("");
  const [cityFilter, setCityFilter] = React.useState("all");
  const [selected, setSelected] = React.useState<SelectedAssignment[]>([]);
  const [submitting, setSubmitting] = React.useState(false);

  const availableCities = React.useMemo(() => {
    const set = new Set<string>();
    influencers.forEach((inf) => {
      if (inf.status !== "blocked" && inf.city) set.add(inf.city);
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [influencers]);

  const totalEligible = React.useMemo(
    () => influencers.filter((inf) => inf.status !== "blocked").length,
    [influencers]
  );

  const budgetNum = Math.max(0, Number(totalBudget) || 0);
  const committedTotal = selected.reduce((s, item) => s + (Number(item.agreed_fee) || 0), 0);
  const remainingUncommitted = budgetNum - committedTotal;
  const isOverBudget = committedTotal > budgetNum;
  const totalGeneratedVisits = selected.reduce(
    (s, item) => s + Math.max(1, Number(item.assigned_visits) || 1),
    0
  );

  const filteredInfluencers = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return influencers.filter((inf) => {
      if (inf.status === "blocked") return false;
      if (cityFilter !== "all" && inf.city !== cityFilter) return false;
      if (!q) return true;
      return (
        inf.profile.full_name.toLowerCase().includes(q) ||
        inf.profile.email.toLowerCase().includes(q) ||
        (inf.profile.phone || "").toLowerCase().includes(q) ||
        inf.city.toLowerCase().includes(q) ||
        inf.state.toLowerCase().includes(q) ||
        inf.handle_instagram.toLowerCase().includes(q) ||
        inf.niche.some((n) => n.toLowerCase().includes(q)) ||
        inf.language.some((l) => l.toLowerCase().includes(q))
      );
    });
  }, [influencers, search, cityFilter]);

  async function createInlineBrand() {
    if (!newBrandName.trim()) return;
    const res = await fetch("/api/admin/brands", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newBrandName, industry: newBrandIndustry }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error || "Could not create brand.");
      return;
    }
    setBrands((prev) => [...prev, data.brand]);
    setBrandId(data.brand.id);
    setNewBrandName("");
    setNewBrandIndustry("");
    setNewBrandOpen(false);
    toast.success(`Brand "${data.brand.name}" created`);
  }

  function toggleInfluencer(inf: InfluencerWithProfile) {
    const exists = selected.some((s) => s.influencer.id === inf.id);
    if (exists) {
      setSelected((prev) => prev.filter((s) => s.influencer.id !== inf.id));
    } else {
      setSelected((prev) => [
        ...prev,
        {
          influencer: inf,
          agreed_fee: inf.rate_card?.visit_package_inr || inf.rate_card?.post_inr || 35000,
          assigned_visits: 2,
          access_pin: randomSixDigitPin(),
          deliverables: deliverablesSummary,
          default_location: `${inf.city} Flagship Outlet`,
        },
      ]);
    }
  }

  function updateAssignment(
    infId: string,
    patch: Partial<Omit<SelectedAssignment, "influencer">>
  ) {
    setSelected((prev) =>
      prev.map((item) => (item.influencer.id === infId ? { ...item, ...patch } : item))
    );
  }

  async function handleFinish() {
    setSubmitting(true);
    try {
      // 1. Create Campaign
      const createRes = await fetch("/api/admin/campaigns", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          brand_id: brandId,
          title,
          objective,
          description,
          deliverables_summary: deliverablesSummary,
          start_date: startDate,
          end_date: endDate,
          total_budget: budgetNum,
          status,
          target_visits_total: totalGeneratedVisits,
        }),
      });
      const created = await createRes.json();
      if (!createRes.ok) {
        toast.error(created.error || "Could not create campaign.");
        return;
      }

      const campaignId = created.campaign.id;

      // 2. Assign influencers & auto-generate visits if any selected
      if (selected.length > 0) {
        const assignRes = await fetch(`/api/admin/campaigns/${campaignId}/assign`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            assignments: selected.map((s) => ({
              influencer_id: s.influencer.id,
              agreed_fee: Number(s.agreed_fee) || 0,
              assigned_visits: Math.max(1, Number(s.assigned_visits) || 1),
              access_pin: s.access_pin.replace(/\D/g, ""),
              deliverables: s.deliverables,
              default_location: s.default_location,
              auto_generate_visits: true,
            })),
          }),
        });
        if (!assignRes.ok) {
          const err = await assignRes.json();
          toast.error(err.error || "Campaign created, but assignments failed.");
        }
      }

      toast.success(
        `Campaign "${title}" launched with ${selected.length} creator(s) & ${totalGeneratedVisits} generated visit(s)`
      );
      router.push(`/admin/campaigns/${campaignId}`);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="pb-3 border-b border-[#E6E1D9]">
        <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#68625B]">
          Campaign Wizard · Step {step} of 3
        </p>
        <h1 className="mt-1 font-display text-3xl tracking-[-0.03em] text-[#111010]">
          Create Campaign &amp; Assign Roster
        </h1>
      </div>

      {/* Stepper */}
      <div className="grid grid-cols-3 border border-[#E6E1D9] bg-[#FFFFFF] rounded-[2px] divide-x divide-[#E6E1D9] text-[11px] sm:text-xs">
        {[
          { num: 1, short: "01. Brief", label: "01. Details & INR Budget" },
          { num: 2, short: "02. Roster", label: "02. Assign Creators & Budget Tracker" },
          { num: 3, short: "03. Launch", label: "03. Review & Generate Visits" },
        ].map((item) => (
          <button
            key={item.num}
            type="button"
            onClick={() => {
              if (item.num === 1 || (title.trim() && brandId)) {
                setStep(item.num as 1 | 2 | 3);
              }
            }}
            className={
              step === item.num
                ? "py-2.5 px-2.5 sm:py-3 sm:px-4 bg-[#111010] text-[#FAF8F5] font-medium text-center sm:text-left cursor-pointer touch-manipulation"
                : "py-2.5 px-2.5 sm:py-3 sm:px-4 text-[#68625B] hover:bg-[#FAF8F5] text-center sm:text-left cursor-pointer touch-manipulation"
            }
          >
            <span className="sm:hidden">{item.short}</span>
            <span className="hidden sm:inline">{item.label}</span>
          </button>
        ))}
      </div>

      {/* STEP 1 */}
      {step === 1 ? (
        <Card>
          <CardHeader>
            <CardTitle>Campaign Brief &amp; Commercials</CardTitle>
            <CardDescription>Define client brand, schedule window, and INR budget</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <Label className="mb-0">Brand *</Label>
                  <button
                    type="button"
                    onClick={() => setNewBrandOpen((v) => !v)}
                    className="text-[11px] font-mono text-[#68625B] hover:underline cursor-pointer"
                  >
                    + New brand
                  </button>
                </div>
                <Select
                  id="campaign-brand"
                  value={brandId}
                  onChange={(e) => setBrandId(e.target.value)}
                >
                  {brands.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </Select>
              </div>

              <div>
                <Label htmlFor="campaign-status">Initial Status</Label>
                <Select
                  id="campaign-status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value as CampaignStatus)}
                >
                  <option value="active">Active</option>
                  <option value="draft">Draft</option>
                </Select>
              </div>
            </div>

            {newBrandOpen ? (
              <div className="border border-[#E6E1D9] bg-[#FAF8F5] p-4 rounded-[2px] flex flex-wrap gap-2 items-end">
                <div className="flex-1 min-w-[160px]">
                  <Label>New Brand Name</Label>
                  <Input
                    value={newBrandName}
                    onChange={(e) => setNewBrandName(e.target.value)}
                    placeholder="e.g. Solis Eyewear"
                  />
                </div>
                <div className="flex-1 min-w-[160px]">
                  <Label>Industry</Label>
                  <Input
                    value={newBrandIndustry}
                    onChange={(e) => setNewBrandIndustry(e.target.value)}
                    placeholder="e.g. Luxury Eyewear"
                  />
                </div>
                <Button type="button" size="md" variant="primary" onClick={createInlineBrand}>
                  <Plus className="h-3.5 w-3.5" /> Add Brand
                </Button>
              </div>
            ) : null}

            <div>
              <Label htmlFor="campaign-title">Campaign Title *</Label>
              <Input
                id="campaign-title"
                required
                placeholder="e.g. Winter Flagship Espresso Launch"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>

            <div className="grid sm:grid-cols-3 gap-4">
              <div>
                <Label htmlFor="campaign-budget">Total Budget (INR) *</Label>
                <Input
                  id="campaign-budget"
                  type="number"
                  min={0}
                  required
                  value={totalBudget}
                  onChange={(e) => setTotalBudget(e.target.value)}
                />
                <p className="mt-1 font-mono text-[11px] text-[#68625B]">
                  Formatted: {formatINR(budgetNum)}
                </p>
              </div>
              <div>
                <Label htmlFor="campaign-start">Start Date *</Label>
                <Input
                  id="campaign-start"
                  type="date"
                  required
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="campaign-end">End Date *</Label>
                <Input
                  id="campaign-end"
                  type="date"
                  required
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                />
              </div>
            </div>

            <div>
              <Label htmlFor="campaign-objective">Campaign Objective</Label>
              <Input
                id="campaign-objective"
                placeholder="e.g. Drive 20 verified store visits across Mumbai and Bengaluru"
                value={objective}
                onChange={(e) => setObjective(e.target.value)}
              />
            </div>

            <div>
              <Label htmlFor="campaign-deliverables">Deliverables Summary</Label>
              <Input
                id="campaign-deliverables"
                value={deliverablesSummary}
                onChange={(e) => setDeliverablesSummary(e.target.value)}
              />
            </div>

            <div>
              <Label htmlFor="campaign-description">Full Brief Description</Label>
              <Textarea
                id="campaign-description"
                rows={3}
                placeholder="Detailed brief visible to assigned creators in their portal..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            <div className="flex justify-end pt-3 border-t border-[#F0ECE5]">
              <Button
                type="button"
                variant="primary"
                onClick={() => {
                  if (!title.trim() || !brandId) {
                    toast.error("Enter a campaign title and select a brand first.");
                    return;
                  }
                  setStep(2);
                }}
              >
                Next: Assign Influencers <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : null}

      {/* STEP 2 */}
      {step === 2 ? (
        <div className="space-y-5">
          {/* Live Budget Commitment Tracker */}
          <div
            className={
              isOverBudget
                ? "border-2 border-[#703932] bg-[#F4ECEA] p-5 rounded-[2px] space-y-2"
                : "border border-[#E6E1D9] bg-[#FFFFFF] p-5 rounded-[2px] space-y-2"
            }
          >
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#68625B]">
                  Live Budget Tracker (INR)
                </div>
                <div className="mt-1 flex flex-wrap items-baseline gap-4 tabular-nums">
                  <span className="font-display text-2xl text-[#111010]">
                    Committed: {formatINR(committedTotal)}
                  </span>
                  <span className="text-xs text-[#68625B]">
                    Total Budget: {formatINR(budgetNum)}
                  </span>
                  <span
                    className={
                      isOverBudget
                        ? "text-xs font-mono font-medium text-[#703932]"
                        : "text-xs font-mono text-[#344B32]"
                    }
                  >
                    {isOverBudget
                      ? `OVER BUDGET BY ${formatINR(Math.abs(remainingUncommitted))}`
                      : `Remaining: ${formatINR(remainingUncommitted)}`}
                  </span>
                </div>
              </div>
              <div className="font-mono text-xs text-[#4A4540]">
                {selected.length} creator(s) · {totalGeneratedVisits} visit(s) to generate
              </div>
            </div>

            {isOverBudget ? (
              <div
                role="alert"
                className="flex items-center gap-2 text-xs font-medium text-[#703932] pt-1"
              >
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span>
                  Warning: Total committed influencer fees exceed the campaign budget by{" "}
                  {formatINR(committedTotal - budgetNum)}. Adjust fees or increase the
                  campaign budget before confirming.
                </span>
              </div>
            ) : null}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Multi-select Roster Picker */}
            <Card className="lg:col-span-5">
              <CardHeader className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <CardTitle>Select Creators</CardTitle>
                  <span className="text-[11px] text-[#68625B]">
                    {filteredInfluencers.length} of {totalEligible}
                  </span>
                </div>
                <div className="relative">
                  <Search className="h-3.5 w-3.5 text-[#68625B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <Input
                    aria-label="Search influencers to assign"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search name, @handle, email, city, niche..."
                    className="pl-9 pr-8 h-9 text-xs"
                  />
                  {search ? (
                    <button
                      type="button"
                      onClick={() => setSearch("")}
                      aria-label="Clear search"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 h-5 w-5 rounded-full inline-flex items-center justify-center text-[#68625B] hover:text-[#111010] hover:bg-[#EFECE7] cursor-pointer"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  ) : null}
                </div>
                {availableCities.length > 1 ? (
                  <Select
                    aria-label="Filter by city"
                    value={cityFilter}
                    onChange={(e) => setCityFilter(e.target.value)}
                    className="h-8 text-xs"
                  >
                    <option value="all">All cities ({totalEligible})</option>
                    {availableCities.map((city) => (
                      <option key={city} value={city}>
                        {city}
                      </option>
                    ))}
                  </Select>
                ) : null}
              </CardHeader>
              <CardContent className="p-0 max-h-[420px] overflow-y-auto divide-y divide-[#F0ECE5]">
                {filteredInfluencers.length === 0 ? (
                  <div className="px-4 py-10 text-center text-xs text-[#68625B] space-y-2">
                    <p>No influencers match your filter.</p>
                    <button
                      type="button"
                      onClick={() => {
                        setSearch("");
                        setCityFilter("all");
                      }}
                      className="text-[#111010] underline underline-offset-2 hover:text-[#9A7B5C] cursor-pointer"
                    >
                      Clear filters
                    </button>
                  </div>
                ) : (
                  filteredInfluencers.map((inf) => {
                    const picked = selected.some((s) => s.influencer.id === inf.id);
                    return (
                      <button
                        key={inf.id}
                        type="button"
                        onClick={() => toggleInfluencer(inf)}
                        className={
                          picked
                            ? "w-full text-left px-4 py-3 bg-[#FAF8F5] flex items-center justify-between gap-2 cursor-pointer transition-colors"
                            : "w-full text-left px-4 py-3 hover:bg-[#FAF8F5]/75 flex items-center justify-between gap-2 cursor-pointer transition-colors"
                        }
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-medium text-[#111010] truncate">
                            {inf.profile.full_name}
                          </div>
                          <div className="text-[11px] text-[#68625B] truncate">
                            <span className="text-[#9A7B5C]">{inf.handle_instagram}</span> ·{" "}
                            {inf.city} · {formatCompactCount(inf.followers_instagram)}
                          </div>
                        </div>
                        <span
                          className={
                            picked
                              ? "h-5 w-5 inline-flex items-center justify-center bg-[#111010] text-white rounded-full shrink-0"
                              : "h-5 w-5 inline-flex items-center justify-center border border-[#D8D1C7] rounded-full shrink-0"
                          }
                        >
                          {picked ? <Check className="h-3 w-3" /> : null}
                        </span>
                      </button>
                    );
                  })
                )}
              </CardContent>
            </Card>

            {/* Per-Influencer Commercials & Visit Count */}
            <Card className="lg:col-span-7">
              <CardHeader>
                <CardTitle>Assigned Roster &amp; Visit Schedule ({selected.length})</CardTitle>
                <CardDescription>
                  Set agreed INR fee and number of visits (visits auto-generate evenly across campaign dates)
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {selected.length === 0 ? (
                  <p className="py-10 text-center text-xs text-[#68625B]">
                    Select one or more creators from the left roster to configure fees and visits.
                  </p>
                ) : (
                  selected.map((item) => (
                    <div
                      key={item.influencer.id}
                      className="border border-[#E6E1D9] bg-[#FAF8F5] p-4 rounded-[2px] space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="text-sm font-medium text-[#111010]">
                            {item.influencer.profile.full_name}
                          </div>
                          <div className="text-[11px] font-mono text-[#68625B]">
                            {item.influencer.handle_instagram} · {item.influencer.city}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => toggleInfluencer(item.influencer)}
                          className="p-1.5 text-[#68625B] hover:text-[#703932] cursor-pointer"
                          aria-label="Remove creator"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                        <div>
                          <Label>Agreed Fee (INR)</Label>
                          <Input
                            type="number"
                            min={0}
                            value={item.agreed_fee}
                            onChange={(e) =>
                              updateAssignment(item.influencer.id, {
                                agreed_fee: Number(e.target.value),
                              })
                            }
                          />
                        </div>
                        <div>
                          <Label>Assigned Visits</Label>
                          <Input
                            type="number"
                            min={1}
                            max={20}
                            value={item.assigned_visits}
                            onChange={(e) =>
                              updateAssignment(item.influencer.id, {
                                assigned_visits: Number(e.target.value),
                              })
                            }
                          />
                        </div>
                        <div>
                          <Label>Campaign PIN (4–8 digits) *</Label>
                          <div className="flex gap-1.5">
                            <Input
                              type="text"
                              inputMode="numeric"
                              maxLength={8}
                              required
                              placeholder="482910"
                              aria-label={`Campaign PIN for ${item.influencer.profile.full_name}`}
                              value={item.access_pin}
                              onChange={(e) =>
                                updateAssignment(item.influencer.id, {
                                  access_pin: e.target.value.replace(/\D/g, ""),
                                })
                              }
                              className="font-mono tracking-[0.16em]"
                            />
                            <button
                              type="button"
                              title="Generate new 6-digit PIN"
                              aria-label={`Regenerate PIN for ${item.influencer.profile.full_name}`}
                              onClick={() =>
                                updateAssignment(item.influencer.id, {
                                  access_pin: randomSixDigitPin(),
                                })
                              }
                              className="h-10 w-10 shrink-0 inline-flex items-center justify-center border border-[#E6E1D9] bg-[#FFFFFF] hover:border-[#111010] rounded-[2px] cursor-pointer"
                            >
                              <RefreshCw className="h-3.5 w-3.5 text-[#4A4540]" />
                            </button>
                          </div>
                        </div>
                        <div>
                          <Label>Default Location</Label>
                          <Input
                            value={item.default_location}
                            onChange={(e) =>
                              updateAssignment(item.influencer.id, {
                                default_location: e.target.value,
                              })
                            }
                          />
                        </div>
                      </div>

                      <div>
                        <Label>Deliverables</Label>
                        <Input
                          value={item.deliverables}
                          onChange={(e) =>
                            updateAssignment(item.influencer.id, {
                              deliverables: e.target.value,
                            })
                          }
                        />
                      </div>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </div>

          <div className="flex items-center justify-between">
            <Button type="button" variant="outline" onClick={() => setStep(1)}>
              <ArrowLeft className="h-4 w-4" /> Back to Details
            </Button>
            <Button type="button" variant="primary" onClick={() => setStep(3)}>
              Next: Review &amp; Generate Visits <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      ) : null}

      {/* STEP 3 */}
      {step === 3 ? (
        <Card>
          <CardHeader>
            <CardTitle>Confirm Campaign &amp; Auto-Generate Visits</CardTitle>
            <CardDescription>
              Each assigned creator signs in at /login using their email and the Campaign PIN below.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            {selected.length > 0 ? (
              <div className="border border-[#E6E1D9] rounded-[2px] overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="bg-[#FAF8F5] border-b border-[#E6E1D9] text-left font-mono text-[10px] uppercase text-[#68625B]">
                      <th className="p-2.5">Creator</th>
                      <th className="p-2.5">Login Email</th>
                      <th className="p-2.5">Campaign PIN</th>
                      <th className="p-2.5 text-right">Fee / Visits</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F0ECE5]">
                    {selected.map((s) => (
                      <tr key={s.influencer.id}>
                        <td className="p-2.5 font-medium text-[#111010]">
                          {s.influencer.profile.full_name}
                        </td>
                        <td className="p-2.5 font-mono text-[#4A4540]">
                          {s.influencer.profile.email}
                        </td>
                        <td className="p-2.5 font-mono font-semibold tracking-[0.18em] text-[#1D1D1B]">
                          {s.access_pin || "Auto-gen"}
                        </td>
                        <td className="p-2.5 text-right font-mono tabular-nums">
                          {formatINR(s.agreed_fee)} · {s.assigned_visits}v
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : null}
            <div className="grid sm:grid-cols-3 gap-4 border border-[#E6E1D9] bg-[#FAF8F5] p-5 rounded-[2px] text-xs">
              <div>
                <div className="font-mono uppercase text-[10px] text-[#68625B]">Campaign</div>
                <div className="mt-1 font-medium text-sm text-[#111010]">{title}</div>
                <div className="text-[#68625B] mt-0.5">
                  {startDate} → {endDate}
                </div>
              </div>
              <div>
                <div className="font-mono uppercase text-[10px] text-[#68625B]">
                  Budget vs Committed
                </div>
                <div className="mt-1 font-mono text-sm font-medium text-[#111010]">
                  {formatINR(committedTotal)} / {formatINR(budgetNum)}
                </div>
                {isOverBudget ? (
                  <div className="text-[#703932] font-medium mt-0.5">Exceeds budget!</div>
                ) : (
                  <div className="text-[#344B32] mt-0.5">Within budget</div>
                )}
              </div>
              <div>
                <div className="font-mono uppercase text-[10px] text-[#68625B]">
                  Visits to Auto-Generate
                </div>
                <div className="mt-1 font-mono text-sm font-medium text-[#111010]">
                  {totalGeneratedVisits} visits across {selected.length} creator(s)
                </div>
                <div className="text-[#68625B] mt-0.5">3 proofs required per visit</div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-[#F0ECE5]">
              <Button type="button" variant="outline" onClick={() => setStep(2)}>
                <ArrowLeft className="h-4 w-4" /> Back to Assignments
              </Button>
              <Button
                type="button"
                variant="accent"
                size="lg"
                disabled={submitting}
                onClick={handleFinish}
              >
                {submitting ? "Creating Campaign..." : "Create Campaign & Generate Visits"}
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}

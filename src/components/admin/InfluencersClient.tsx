"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  getPaginationRowModel,
  flexRender,
  type ColumnDef,
  type SortingState,
} from "@tanstack/react-table";
import {
  Download,
  Upload,
  Plus,
  Search,
  ArrowUpDown,
  FileSpreadsheet,
  AlertCircle,
  CheckCircle2,
  ExternalLink,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Textarea } from "@/components/ui/input";
import { Badge, formatStatusLabel, statusToBadgeVariant } from "@/components/ui/badge";
import { Modal } from "@/components/ui/modal";
import { formatCompactCount, formatINR } from "@/lib/utils";
import type { InfluencerWithProfile } from "@/types/database";

export interface InfluencerRowData extends InfluencerWithProfile {
  earnings: { earned: number; paid: number; pending: number };
}

interface PreviewRow {
  rowNumber: number;
  raw: Record<string, unknown>;
  errors: string[];
  valid: boolean;
  skip?: boolean;
}

export function InfluencersClient({ initialData }: { initialData: InfluencerRowData[] }) {
  const router = useRouter();
  const [rows, setRows] = React.useState<InfluencerRowData[]>(initialData);
  const [search, setSearch] = React.useState("");
  const [cityFilter, setCityFilter] = React.useState("");
  const [nicheFilter, setNicheFilter] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState("");
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [selectedIds, setSelectedIds] = React.useState<Record<string, boolean>>({});

  // Modals
  const [manualOpen, setManualOpen] = React.useState(false);
  const [uploadOpen, setUploadOpen] = React.useState(false);

  // Manual form state
  const [manualSaving, setManualSaving] = React.useState(false);
  const [manualForm, setManualForm] = React.useState({
    full_name: "",
    email: "",
    phone: "",
    instagram_handle: "",
    instagram_followers: "50000",
    youtube_handle: "",
    youtube_subscribers: "0",
    niche: "Food & Dining",
    city: "Mumbai",
    state: "Maharashtra",
    language: "English, Hindi",
    engagement_rate: "5.2",
    rate_per_post: "25000",
    bio: "",
    notes: "",
  });

  // Upload state
  const [previewRows, setPreviewRows] = React.useState<PreviewRow[]>([]);
  const [uploading, setUploading] = React.useState(false);
  const [importSummary, setImportSummary] = React.useState<{
    importedCount: number;
    failedCount: number;
    failed: Array<{ rowNumber: number; email: string; errors: string[] }>;
  } | null>(null);

  const cities = React.useMemo(
    () => Array.from(new Set(rows.map((r) => r.city).filter(Boolean))).sort(),
    [rows]
  );
  const niches = React.useMemo(
    () => Array.from(new Set(rows.flatMap((r) => r.niche).filter(Boolean))).sort(),
    [rows]
  );

  const filtered = React.useMemo(() => {
    return rows.filter((r) => {
      if (statusFilter && r.status !== statusFilter) return false;
      if (cityFilter && r.city !== cityFilter) return false;
      if (nicheFilter && !r.niche.includes(nicheFilter)) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        const hit =
          r.profile.full_name.toLowerCase().includes(q) ||
          r.profile.email.toLowerCase().includes(q) ||
          r.handle_instagram.toLowerCase().includes(q) ||
          r.city.toLowerCase().includes(q) ||
          r.niche.some((n) => n.toLowerCase().includes(q));
        if (!hit) return false;
      }
      return true;
    });
  }, [rows, search, cityFilter, nicheFilter, statusFilter]);

  async function refreshList() {
    const res = await fetch("/api/admin/influencers");
    if (res.ok) {
      const data = await res.json();
      setRows(data.influencers || []);
    }
    router.refresh();
  }

  const columns = React.useMemo<ColumnDef<InfluencerRowData>[]>(
    () => [
      {
        id: "select",
        header: () => (
          <input
            type="checkbox"
            aria-label="Select all visible"
            checked={
              filtered.length > 0 && filtered.every((r) => Boolean(selectedIds[r.id]))
            }
            onChange={(e) => {
              const next: Record<string, boolean> = {};
              if (e.target.checked) filtered.forEach((r) => (next[r.id] = true));
              setSelectedIds(next);
            }}
          />
        ),
        cell: ({ row }) => (
          <input
            type="checkbox"
            aria-label={`Select ${row.original.profile.full_name}`}
            checked={Boolean(selectedIds[row.original.id])}
            onChange={(e) =>
              setSelectedIds((prev) => ({
                ...prev,
                [row.original.id]: e.target.checked,
              }))
            }
          />
        ),
      },
      {
        accessorFn: (row) => row.profile.full_name,
        id: "name",
        header: "Creator",
        cell: ({ row }) => (
          <div>
            <Link
              href={`/admin/influencers/${row.original.id}`}
              className="font-medium text-[#111010] hover:underline underline-offset-4"
            >
              {row.original.profile.full_name}
            </Link>
            <div className="text-[11px] font-mono text-[#68625B]">
              {row.original.handle_instagram} · {row.original.profile.email}
            </div>
          </div>
        ),
      },
      {
        accessorKey: "city",
        header: "City",
        cell: ({ row }) => (
          <div className="text-xs">
            <div>{row.original.city}</div>
            <div className="text-[11px] text-[#857E76]">{row.original.state}</div>
          </div>
        ),
      },
      {
        id: "niche",
        header: "Niche",
        cell: ({ row }) => (
          <div className="flex flex-wrap gap-1 max-w-[190px]">
            {row.original.niche.slice(0, 2).map((n) => (
              <span
                key={n}
                className="text-[10px] px-1.5 py-0.5 bg-[#FAF8F5] border border-[#E6E1D9] text-[#4A4540]"
              >
                {n}
              </span>
            ))}
          </div>
        ),
      },
      {
        accessorKey: "followers_instagram",
        header: "IG Reach",
        cell: ({ row }) => (
          <div className="tabular-nums text-xs font-mono">
            <div>{formatCompactCount(row.original.followers_instagram)}</div>
            <div className="text-[10px] text-[#68625B]">
              {row.original.avg_engagement_rate}% ER
            </div>
          </div>
        ),
      },
      {
        accessorFn: (row) => row.rate_card?.post_inr || 0,
        id: "rate",
        header: "Post Rate",
        cell: ({ row }) => (
          <span className="tabular-nums text-xs font-mono">
            {formatINR(row.original.rate_card?.post_inr || 0)}
          </span>
        ),
      },
      {
        accessorFn: (row) => row.earnings.earned,
        id: "earned",
        header: "Committed / Paid",
        cell: ({ row }) => (
          <div className="tabular-nums text-xs font-mono">
            <div className="text-[#111010]">{formatINR(row.original.earnings.earned)}</div>
            <div className="text-[10px] text-[#344B32]">
              Paid: {formatINR(row.original.earnings.paid)}
            </div>
          </div>
        ),
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => (
          <Badge variant={statusToBadgeVariant(row.original.status)}>
            {formatStatusLabel(row.original.status)}
          </Badge>
        ),
      },
      {
        id: "actions",
        header: "",
        cell: ({ row }) => (
          <Link
            href={`/admin/influencers/${row.original.id}`}
            className="inline-flex items-center gap-1 text-xs text-[#68625B] hover:text-[#111010]"
          >
            View <ExternalLink className="h-3 w-3" />
          </Link>
        ),
      },
    ],
    [filtered, selectedIds]
  );

  const table = useReactTable({
    data: filtered,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageSize: 10 } },
  });

  const selectedCount = Object.values(selectedIds).filter(Boolean).length;

  async function handleBulkStatus(newStatus: "active" | "paused" | "blocked") {
    const ids = Object.entries(selectedIds)
      .filter(([, v]) => v)
      .map(([k]) => k);
    for (const id of ids) {
      await fetch(`/api/admin/influencers/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
    }
    toast.success(`Updated ${ids.length} creator(s) to ${newStatus}`);
    setSelectedIds({});
    await refreshList();
  }

  async function handleExportFiltered() {
    const XLSX = await import("xlsx");
    const exportRows = filtered.map((r) => ({
      full_name: r.profile.full_name,
      email: r.profile.email,
      phone: r.profile.phone,
      instagram_handle: r.handle_instagram,
      instagram_followers: r.followers_instagram,
      youtube_handle: r.handle_youtube,
      youtube_subscribers: r.followers_youtube,
      niche: r.niche.join(", "),
      city: r.city,
      state: r.state,
      language: r.language.join(", "),
      engagement_rate: r.avg_engagement_rate,
      rate_per_post: r.rate_card?.post_inr || 0,
      status: r.status,
      total_earned_inr: r.earnings.earned,
      total_paid_inr: r.earnings.paid,
    }));
    const ws = XLSX.utils.json_to_sheet(exportRows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Influencers");
    XLSX.writeFile(wb, "fosters-media-influencers-export.xlsx");
    toast.success(`Exported ${exportRows.length} influencers`);
  }

  async function handleManualSubmit(e: React.FormEvent) {
    e.preventDefault();
    setManualSaving(true);
    try {
      const res = await fetch("/api/admin/influencers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: manualForm.full_name,
          email: manualForm.email,
          phone: manualForm.phone,
          instagram_handle: manualForm.instagram_handle,
          instagram_followers: Number(manualForm.instagram_followers) || 0,
          youtube_handle: manualForm.youtube_handle,
          youtube_subscribers: Number(manualForm.youtube_subscribers) || 0,
          niche: manualForm.niche,
          city: manualForm.city,
          state: manualForm.state,
          language: manualForm.language,
          engagement_rate: Number(manualForm.engagement_rate) || 0,
          rate_per_post: Number(manualForm.rate_per_post) || 0,
          bio: manualForm.bio,
          notes: manualForm.notes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Could not create creator account.");
        return;
      }
      toast.success(
        `Creator ${manualForm.full_name} added — assign a campaign to issue their login PIN`
      );
      setManualOpen(false);
      await refreshList();
    } finally {
      setManualSaving(false);
    }
  }

  async function validateRawRows(rawRows: Array<Record<string, unknown>>) {
    const res = await fetch("/api/admin/influencers/import", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ rows: rawRows, validate_only: true }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error || "Validation failed.");
      return;
    }
    setPreviewRows(data.results || []);
  }

  async function handleFileSelected(file: File) {
    setImportSummary(null);
    const ext = file.name.split(".").pop()?.toLowerCase();
    if (ext === "csv") {
      const Papa = (await import("papaparse")).default;
      Papa.parse<Record<string, unknown>>(file, {
        header: true,
        skipEmptyLines: true,
        complete: async (parsed) => {
          await validateRawRows(parsed.data);
        },
      });
    } else {
      const [XLSX, buf] = await Promise.all([import("xlsx"), file.arrayBuffer()]);
      const wb = XLSX.read(buf, { type: "array" });
      const firstSheet = wb.Sheets[wb.SheetNames[0]];
      const jsonRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(firstSheet, {
        defval: "",
      });
      await validateRawRows(jsonRows);
    }
  }

  async function updatePreviewCell(index: number, field: string, value: string) {
    const next = previewRows.map((r, i) =>
      i === index ? { ...r, raw: { ...r.raw, [field]: value } } : r
    );
    setPreviewRows(next);
    await validateRawRows(next.map((r) => r.raw));
  }

  async function commitBulkImport() {
    const rowsToImport = previewRows.filter((r) => !r.skip && r.valid).map((r) => r.raw);
    if (rowsToImport.length === 0) {
      toast.error("Fix or unskip at least one valid row before importing.");
      return;
    }
    setUploading(true);
    try {
      const res = await fetch("/api/admin/influencers/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rows: rowsToImport,
          send_invite: false,
          validate_only: false,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Import failed.");
        return;
      }
      const skippedErrors = previewRows
        .filter((r) => r.skip || !r.valid)
        .map((r) => ({
          rowNumber: r.rowNumber,
          email: String(r.raw.email || ""),
          errors: r.errors.length > 0 ? r.errors : ["Skipped by admin"],
        }));
      setImportSummary({
        importedCount: data.importedCount,
        failedCount: data.failedCount + skippedErrors.length,
        failed: [...(data.failed || []), ...skippedErrors],
      });
      toast.success(`Imported ${data.importedCount} influencer(s)`);
      await refreshList();
    } finally {
      setUploading(false);
    }
  }

  function downloadErrorReport() {
    if (!importSummary || importSummary.failed.length === 0) return;
    const csvLines = [
      "row_number,email,errors",
      ...importSummary.failed.map(
        (f) => `${f.rowNumber},"${f.email.replace(/"/g, '""')}","${f.errors.join("; ").replace(/"/g, '""')}"`
      ),
    ];
    const blob = new Blob([csvLines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "fosters-influencer-import-errors.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      {/* Header + 3 Onboarding Actions */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-3 border-b border-[#E6E1D9]">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#68625B]">
            Creator Roster
          </p>
          <h1 className="mt-1 font-display text-3xl tracking-[-0.03em] text-[#111010]">
            Influencers ({rows.length})
          </h1>
        </div>

        <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2">
          <a
            href="/api/admin/influencers/template?format=xlsx"
            className="h-10 sm:h-9 px-3 inline-flex items-center justify-center gap-1.5 border border-[#E6E1D9] bg-[#FFFFFF] text-xs font-medium rounded-[2px] hover:border-[#111010]"
          >
            <FileSpreadsheet className="h-3.5 w-3.5 shrink-0" /> Template (.xlsx)
          </a>
          <a
            href="/api/admin/influencers/template?format=csv"
            className="h-10 sm:h-9 px-3 inline-flex items-center justify-center gap-1.5 border border-[#E6E1D9] bg-[#FFFFFF] text-xs font-medium rounded-[2px] hover:border-[#111010]"
          >
            <Download className="h-3.5 w-3.5 shrink-0" /> Template (.csv)
          </a>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="bg-[#FFFFFF] h-10 sm:h-9"
            onClick={() => {
              setPreviewRows([]);
              setImportSummary(null);
              setUploadOpen(true);
            }}
          >
            <Upload className="h-3.5 w-3.5 shrink-0" /> Upload
          </Button>
          <Button
            type="button"
            variant="accent"
            size="sm"
            className="h-10 sm:h-9"
            onClick={() => setManualOpen(true)}
          >
            <Plus className="h-3.5 w-3.5 shrink-0" /> Add Manually
          </Button>
        </div>
      </div>

      {/* Filters & Bulk Actions Bar */}
      <div className="bg-[#FFFFFF] border border-[#E6E1D9] p-3.5 sm:p-4 rounded-[2px] flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
        <div className="grid grid-cols-2 sm:flex sm:flex-1 sm:flex-wrap gap-2 items-center">
          <div className="relative col-span-2 sm:flex-1 sm:min-w-[200px] sm:max-w-xs">
            <Search className="h-3.5 w-3.5 text-[#857E76] absolute left-3 top-3.5 sm:top-2.5" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, @handle, email..."
              className="pl-8 sm:h-9 sm:text-xs"
            />
          </div>
          <Select
            value={cityFilter}
            onChange={(e) => setCityFilter(e.target.value)}
            className="w-full sm:w-36 sm:h-9 sm:text-xs"
          >
            <option value="">All cities</option>
            {cities.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </Select>
          <Select
            value={nicheFilter}
            onChange={(e) => setNicheFilter(e.target.value)}
            className="w-full sm:w-44 sm:h-9 sm:text-xs"
          >
            <option value="">All niches</option>
            {niches.map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </Select>
          <Select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="col-span-2 sm:col-span-1 w-full sm:w-32 sm:h-9 sm:text-xs"
          >
            <option value="">All statuses</option>
            <option value="active">Active</option>
            <option value="paused">Paused</option>
            <option value="blocked">Blocked</option>
          </Select>
        </div>

        <div className="flex items-center gap-2">
          {selectedCount > 0 ? (
            <>
              <span className="text-xs font-mono text-[#68625B]">{selectedCount} selected</span>
              <Button size="sm" variant="outline" onClick={() => handleBulkStatus("active")}>
                Activate
              </Button>
              <Button size="sm" variant="outline" onClick={() => handleBulkStatus("paused")}>
                Pause
              </Button>
            </>
          ) : null}
          <Button size="sm" variant="subtle" onClick={handleExportFiltered}>
            <Download className="h-3.5 w-3.5" /> Export ({filtered.length})
          </Button>
        </div>
      </div>

      {/* Mobile Creator Cards + Desktop TanStack Table */}
      <div className="bg-[#FFFFFF] border border-[#E6E1D9] rounded-[2px] overflow-hidden">
        <div className="md:hidden divide-y divide-[#F0ECE5]">
          {table.getRowModel().rows.length === 0 ? (
            <div className="px-4 py-12 text-center text-xs text-[#68625B]">
              No influencers match your filters.
            </div>
          ) : (
            table.getRowModel().rows.map((row) => {
              const inf = row.original;
              return (
                <div key={inf.id} className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-2.5 min-w-0">
                      <input
                        type="checkbox"
                        aria-label={`Select ${inf.profile.full_name}`}
                        checked={Boolean(selectedIds[inf.id])}
                        onChange={(e) =>
                          setSelectedIds((prev) => ({ ...prev, [inf.id]: e.target.checked }))
                        }
                        className="mt-1 h-4 w-4 shrink-0"
                      />
                      <div className="min-w-0">
                        <Link
                          href={`/admin/influencers/${inf.id}`}
                          className="font-display text-base text-[#111010] hover:underline block truncate"
                        >
                          {inf.profile.full_name}
                        </Link>
                        <div className="text-xs font-mono text-[#68625B] truncate">
                          {inf.handle_instagram} · {inf.city}
                        </div>
                      </div>
                    </div>
                    <Badge variant={statusToBadgeVariant(inf.status)} className="shrink-0">
                      {formatStatusLabel(inf.status)}
                    </Badge>
                  </div>

                  <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[#F0ECE5] text-[11px] tabular-nums">
                    <div>
                      <div className="text-[#857E76] uppercase text-[9px] tracking-wider">Reach</div>
                      <div className="font-semibold text-[#111010]">
                        {formatCompactCount(inf.followers_instagram)} · {inf.avg_engagement_rate}%
                      </div>
                    </div>
                    <div>
                      <div className="text-[#857E76] uppercase text-[9px] tracking-wider">Post Rate</div>
                      <div className="font-semibold text-[#111010]">
                        {formatINR(inf.rate_card?.post_inr || 0)}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-[#857E76] uppercase text-[9px] tracking-wider">Paid</div>
                      <div className="font-semibold text-[#344B32]">
                        {formatINR(inf.earnings.paid)}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-1">
                    <div className="flex flex-wrap gap-1 min-w-0">
                      {inf.niche.slice(0, 2).map((n) => (
                        <span
                          key={n}
                          className="text-[10px] px-1.5 py-0.5 bg-[#FAF8F5] border border-[#E6E1D9] text-[#4A4540]"
                        >
                          {n}
                        </span>
                      ))}
                    </div>
                    <Link
                      href={`/admin/influencers/${inf.id}`}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#111010] border border-[#E6E1D9] bg-[#FAF8F5] px-2.5 py-1.5 rounded-[2px] shrink-0"
                    >
                      Open <ExternalLink className="h-3 w-3" />
                    </Link>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div className="hidden md:block overflow-x-auto touch-scroll-x">
          <table className="w-full text-sm">
            <thead>
              {table.getHeaderGroups().map((hg) => (
                <tr key={hg.id} className="border-b border-[#E6E1D9] bg-[#FAF8F5] text-left">
                  {hg.headers.map((header) => (
                    <th
                      key={header.id}
                      onClick={header.column.getToggleSortingHandler()}
                      className="px-4 py-3 font-mono text-[10px] uppercase tracking-[0.12em] text-[#68625B] select-none cursor-pointer whitespace-nowrap"
                    >
                      <span className="inline-flex items-center gap-1">
                        {flexRender(header.column.columnDef.header, header.getContext())}
                        {header.column.getCanSort() && header.id !== "select" && header.id !== "actions" ? (
                          <ArrowUpDown className="h-3 w-3 opacity-50" />
                        ) : null}
                      </span>
                    </th>
                  ))}
                </tr>
              ))}
            </thead>
            <tbody className="divide-y divide-[#F0ECE5]">
              {table.getRowModel().rows.length === 0 ? (
                <tr>
                  <td colSpan={columns.length} className="px-4 py-12 text-center text-xs text-[#68625B]">
                    No influencers match your filters.
                  </td>
                </tr>
              ) : (
                table.getRowModel().rows.map((row) => (
                  <tr key={row.id} className="hover:bg-[#FAF8F5]/70 transition-colors">
                    {row.getVisibleCells().map((cell) => (
                      <td key={cell.id} className="px-4 py-3 align-middle">
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </td>
                    ))}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="px-4 py-3 border-t border-[#F0ECE5] flex items-center justify-between text-xs text-[#68625B]">
          <span className="font-mono">
            Page {table.getState().pagination.pageIndex + 1} of {Math.max(1, table.getPageCount())} ·{" "}
            {filtered.length} creator(s)
          </span>
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="outline"
              disabled={!table.getCanPreviousPage()}
              onClick={() => table.previousPage()}
            >
              Previous
            </Button>
            <Button
              size="sm"
              variant="outline"
              disabled={!table.getCanNextPage()}
              onClick={() => table.nextPage()}
            >
              Next
            </Button>
          </div>
        </div>
      </div>

      {/* MODAL 1: Add Manually */}
      <Modal
        open={manualOpen}
        onClose={() => setManualOpen(false)}
        title="Add Influencer Manually"
        description="Creates an authenticated Creator Portal account and provisions their profile."
        size="lg"
      >
        <form onSubmit={handleManualSubmit} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-3.5">
            <div>
              <Label>Full Name *</Label>
              <Input
                required
                value={manualForm.full_name}
                onChange={(e) => setManualForm({ ...manualForm, full_name: e.target.value })}
              />
            </div>
            <div>
              <Label>Email *</Label>
              <Input
                type="email"
                required
                value={manualForm.email}
                onChange={(e) => setManualForm({ ...manualForm, email: e.target.value })}
              />
            </div>
            <div>
              <Label>Phone</Label>
              <Input
                value={manualForm.phone}
                onChange={(e) => setManualForm({ ...manualForm, phone: e.target.value })}
              />
            </div>
            <div>
              <Label>Instagram Handle *</Label>
              <Input
                required
                placeholder="@handle"
                value={manualForm.instagram_handle}
                onChange={(e) =>
                  setManualForm({ ...manualForm, instagram_handle: e.target.value })
                }
              />
            </div>
            <div>
              <Label>Instagram Followers</Label>
              <Input
                type="number"
                min={0}
                value={manualForm.instagram_followers}
                onChange={(e) =>
                  setManualForm({ ...manualForm, instagram_followers: e.target.value })
                }
              />
            </div>
            <div>
              <Label>YouTube Handle</Label>
              <Input
                value={manualForm.youtube_handle}
                onChange={(e) =>
                  setManualForm({ ...manualForm, youtube_handle: e.target.value })
                }
              />
            </div>
            <div>
              <Label>YouTube Subscribers</Label>
              <Input
                type="number"
                min={0}
                value={manualForm.youtube_subscribers}
                onChange={(e) =>
                  setManualForm({ ...manualForm, youtube_subscribers: e.target.value })
                }
              />
            </div>
            <div>
              <Label>Engagement Rate (%)</Label>
              <Input
                type="number"
                step="0.1"
                value={manualForm.engagement_rate}
                onChange={(e) =>
                  setManualForm({ ...manualForm, engagement_rate: e.target.value })
                }
              />
            </div>
            <div>
              <Label>City *</Label>
              <Input
                required
                value={manualForm.city}
                onChange={(e) => setManualForm({ ...manualForm, city: e.target.value })}
              />
            </div>
            <div>
              <Label>State</Label>
              <Input
                value={manualForm.state}
                onChange={(e) => setManualForm({ ...manualForm, state: e.target.value })}
              />
            </div>
            <div>
              <Label>Niche(s) (comma-separated)</Label>
              <Input
                value={manualForm.niche}
                onChange={(e) => setManualForm({ ...manualForm, niche: e.target.value })}
              />
            </div>
            <div>
              <Label>Languages (comma-separated)</Label>
              <Input
                value={manualForm.language}
                onChange={(e) => setManualForm({ ...manualForm, language: e.target.value })}
              />
            </div>
            <div>
              <Label>Rate per Post (INR)</Label>
              <Input
                type="number"
                min={0}
                value={manualForm.rate_per_post}
                onChange={(e) =>
                  setManualForm({ ...manualForm, rate_per_post: e.target.value })
                }
              />
            </div>
            <div className="flex items-end">
              <div className="w-full border border-[#E6E1D9] bg-[#FAF8F5] px-3 py-2 rounded-[2px] text-[11px] text-[#4A4540]">
                Login uses this email + the Campaign PIN generated when you assign a campaign.
              </div>
            </div>
          </div>

          <div>
            <Label>Bio</Label>
            <Textarea
              rows={2}
              value={manualForm.bio}
              onChange={(e) => setManualForm({ ...manualForm, bio: e.target.value })}
            />
          </div>
          <div>
            <Label>Internal Producer Notes</Label>
            <Textarea
              rows={2}
              value={manualForm.notes}
              onChange={(e) => setManualForm({ ...manualForm, notes: e.target.value })}
            />
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-[#F0ECE5]">
            <Button type="button" variant="outline" onClick={() => setManualOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={manualSaving}>
              {manualSaving ? "Creating..." : "Create Creator Account"}
            </Button>
          </div>
        </form>
      </Modal>

      {/* MODAL 2: Upload Template (CSV / XLSX) */}
      <Modal
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        title="Bulk Upload Influencers (CSV / XLSX)"
        description="Drop your filled Fosters Media template. Every row is validated before import."
        size="xl"
      >
        <div className="space-y-5">
          {importSummary ? (
            <div className="border border-[#E6E1D9] bg-[#FAF8F5] p-5 rounded-[2px] space-y-3">
              <div className="flex items-center gap-2 text-sm font-medium text-[#344B32]">
                <CheckCircle2 className="h-4 w-4" />
                <span>
                  Import complete: {importSummary.importedCount} created,{" "}
                  {importSummary.failedCount} skipped/failed.
                </span>
              </div>
              {importSummary.failed.length > 0 ? (
                <Button size="sm" variant="outline" onClick={downloadErrorReport}>
                  <Download className="h-3.5 w-3.5" /> Download Error Report (.csv)
                </Button>
              ) : null}
            </div>
          ) : null}

          <label className="block border border-dashed border-[#B6A998] bg-[#FAF8F5] hover:border-[#111010] p-8 text-center rounded-[2px] cursor-pointer transition-colors">
            <Upload className="h-6 w-6 mx-auto text-[#68625B]" strokeWidth={1.5} />
            <p className="mt-2 text-sm font-medium text-[#111010]">
              Drop a .xlsx or .csv file here, or click to select
            </p>
            <p className="mt-1 text-xs text-[#68625B]">
              Expected columns: full_name, email, instagram_handle, city, followers, niche, rate_per_post...
            </p>
            <input
              type="file"
              accept=".csv,.xlsx,.xls"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleFileSelected(file);
              }}
            />
          </label>

          {previewRows.length > 0 ? (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3 text-xs font-mono">
                  <Badge variant="ok">
                    {previewRows.filter((r) => r.valid && !r.skip).length} ready
                  </Badge>
                  <Badge variant="danger">
                    {previewRows.filter((r) => !r.valid).length} errors
                  </Badge>
                </div>
                <span className="text-[11px] text-[#68625B]">
                  No OTP emails sent — creators log in with Email + Campaign PIN once assigned.
                </span>
              </div>

              <div className="border border-[#E6E1D9] overflow-x-auto max-h-72">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="bg-[#FAF8F5] border-b border-[#E6E1D9] text-left font-mono text-[10px] uppercase">
                      <th className="p-2">Row</th>
                      <th className="p-2">Name</th>
                      <th className="p-2">Email</th>
                      <th className="p-2">Handle</th>
                      <th className="p-2">City</th>
                      <th className="p-2">Validation</th>
                      <th className="p-2">Skip</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F0ECE5]">
                    {previewRows.map((row, idx) => (
                      <tr
                        key={row.rowNumber}
                        className={row.valid ? "bg-white" : "bg-[#F4ECEA]/60"}
                      >
                        <td className="p-2 font-mono">{row.rowNumber}</td>
                        <td className="p-2">
                          <input
                            className="border border-[#E6E1D9] px-2 py-1 w-32 bg-white text-xs"
                            value={String(row.raw.full_name || "")}
                            onChange={(e) => updatePreviewCell(idx, "full_name", e.target.value)}
                          />
                        </td>
                        <td className="p-2">
                          <input
                            className="border border-[#E6E1D9] px-2 py-1 w-44 bg-white text-xs"
                            value={String(row.raw.email || "")}
                            onChange={(e) => updatePreviewCell(idx, "email", e.target.value)}
                          />
                        </td>
                        <td className="p-2">
                          <input
                            className="border border-[#E6E1D9] px-2 py-1 w-28 bg-white text-xs"
                            value={String(row.raw.instagram_handle || "")}
                            onChange={(e) =>
                              updatePreviewCell(idx, "instagram_handle", e.target.value)
                            }
                          />
                        </td>
                        <td className="p-2">
                          <input
                            className="border border-[#E6E1D9] px-2 py-1 w-24 bg-white text-xs"
                            value={String(row.raw.city || "")}
                            onChange={(e) => updatePreviewCell(idx, "city", e.target.value)}
                          />
                        </td>
                        <td className="p-2 max-w-[220px]">
                          {row.valid ? (
                            <span className="text-[#344B32] inline-flex items-center gap-1">
                              <CheckCircle2 className="h-3.5 w-3.5" /> Valid
                            </span>
                          ) : (
                            <span className="text-[#703932] inline-flex items-start gap-1">
                              <AlertCircle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                              <span>{row.errors.join("; ")}</span>
                            </span>
                          )}
                        </td>
                        <td className="p-2">
                          <input
                            type="checkbox"
                            checked={Boolean(row.skip)}
                            onChange={(e) =>
                              setPreviewRows((prev) =>
                                prev.map((r, i) =>
                                  i === idx ? { ...r, skip: e.target.checked } : r
                                )
                              )
                            }
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setUploadOpen(false)}>
                  Close
                </Button>
                <Button variant="accent" onClick={commitBulkImport} disabled={uploading}>
                  {uploading
                    ? "Importing..."
                    : `Import ${previewRows.filter((r) => r.valid && !r.skip).length} Valid Row(s)`}
                </Button>
              </div>
            </div>
          ) : null}
        </div>
      </Modal>
    </div>
  );
}

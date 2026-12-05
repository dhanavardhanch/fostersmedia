import Link from "next/link";
import { TvMark } from "@/components/brand/TvMark";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#0E0C0B] text-[#F7F3EC] flex flex-col items-center justify-center p-6 text-center">
      <TvMark size={44} className="text-[#8A5A3C]" />
      <p className="mt-6 font-mono text-xs uppercase tracking-[0.18em] text-[#A99D91]">
        404 · Signal Lost
      </p>
      <h1 className="mt-2 font-display text-4xl tracking-[-0.03em]">
        This page does not exist.
      </h1>
      <Link
        href="/"
        className="mt-8 h-11 px-6 inline-flex items-center bg-[#F7F3EC] text-[#0E0C0B] text-xs uppercase tracking-[0.12em] font-medium rounded-[2px] hover:bg-[#FFFFFF]"
      >
        Return to Fosters Media
      </Link>
    </div>
  );
}

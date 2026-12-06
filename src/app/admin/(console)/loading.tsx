export default function AdminSectionLoading() {
  return (
    <div className="space-y-6 animate-pulse" aria-busy="true" aria-label="Loading view">
      <div className="flex items-end justify-between pb-3 border-b border-[#E6E1D9]">
        <div className="space-y-2">
          <div className="h-3 w-28 bg-[#E6DED2] rounded-[2px]" />
          <div className="h-8 w-56 bg-[#E6E1D9] rounded-[2px]" />
        </div>
        <div className="h-9 w-36 bg-[#E6DED2] rounded-[2px]" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {[0, 1, 2].map((i) => (
          <div key={i} className="bg-[#FFFFFF] border border-[#E6E1D9] p-5 rounded-[2px] space-y-3">
            <div className="h-3 w-24 bg-[#F0ECE5] rounded-[2px]" />
            <div className="h-7 w-32 bg-[#E6DED2] rounded-[2px]" />
            <div className="h-2.5 w-40 bg-[#F0ECE5] rounded-[2px]" />
          </div>
        ))}
      </div>

      <div className="bg-[#FFFFFF] border border-[#E6E1D9] rounded-[2px] overflow-hidden">
        <div className="h-11 bg-[#FAF8F5] border-b border-[#E6E1D9]" />
        <div className="divide-y divide-[#F0ECE5]">
          {[0, 1, 2, 3, 4].map((r) => (
            <div key={r} className="h-14 px-5 flex items-center justify-between gap-4">
              <div className="h-3.5 w-1/3 bg-[#F0ECE5] rounded-[2px]" />
              <div className="h-3.5 w-1/5 bg-[#F0ECE5] rounded-[2px]" />
              <div className="h-3.5 w-20 bg-[#E6DED2] rounded-[2px]" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

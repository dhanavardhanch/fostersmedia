export default function CreatorSectionLoading() {
  return (
    <div className="space-y-6 animate-pulse" aria-busy="true" aria-label="Loading view">
      <div className="pb-3 border-b border-[#E6E1D9] space-y-2">
        <div className="h-3 w-28 bg-[#E6DED2] rounded-[2px]" />
        <div className="h-8 w-52 bg-[#E6E1D9] rounded-[2px]" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {[0, 1].map((i) => (
          <div key={i} className="bg-[#FFFFFF] border border-[#E6E1D9] p-6 rounded-[2px] space-y-4">
            <div className="h-3 w-24 bg-[#F0ECE5] rounded-[2px]" />
            <div className="h-6 w-3/4 bg-[#E6DED2] rounded-[2px]" />
            <div className="h-2 w-full bg-[#F0ECE5] rounded-[2px]" />
            <div className="h-8 w-32 bg-[#E6DED2] rounded-[2px]" />
          </div>
        ))}
      </div>
    </div>
  );
}

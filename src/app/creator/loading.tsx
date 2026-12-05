export default function CreatorSectionLoading() {
  return (
    <div className="space-y-6 animate-pulse" aria-busy="true" aria-label="Loading view">
      <div className="pb-3 border-b border-[#DFD7CA] space-y-2">
        <div className="h-3 w-28 bg-[#E6DED2] rounded-[2px]" />
        <div className="h-8 w-52 bg-[#DFD7CA] rounded-[2px]" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {[0, 1].map((i) => (
          <div key={i} className="bg-[#FFFFFF] border border-[#DFD7CA] p-6 rounded-[2px] space-y-4">
            <div className="h-3 w-24 bg-[#EFE9DF] rounded-[2px]" />
            <div className="h-6 w-3/4 bg-[#E6DED2] rounded-[2px]" />
            <div className="h-2 w-full bg-[#EFE9DF] rounded-[2px]" />
            <div className="h-8 w-32 bg-[#E6DED2] rounded-[2px]" />
          </div>
        ))}
      </div>
    </div>
  );
}

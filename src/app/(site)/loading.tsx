export default function SiteSectionLoading() {
  return (
    <div className="min-h-[60vh] bg-[#F7F3EC] px-5 sm:px-8 py-16">
      <div className="mx-auto max-w-7xl space-y-6 animate-pulse">
        <div className="h-3 w-32 bg-[#E6DED2] rounded-[2px]" />
        <div className="h-12 w-2/3 bg-[#DFD7CA] rounded-[2px]" />
        <div className="h-4 w-1/2 bg-[#E6DED2] rounded-[2px]" />
      </div>
    </div>
  );
}

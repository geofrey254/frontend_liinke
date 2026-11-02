export default function LaptopFrame({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto w-full">
      {/* Lid + screen */}
      <div className="rounded-[1rem] lg:rounded-t-[1rem] bg-[#0a0a0a] p-[6px] shadow-[0_30px_80px_-30px_rgba(0,0,0,0.45)] sm:rounded-t-[1.4rem] sm:p-[10px]">
        <div className="overflow-hidden rounded-[0.6rem] lg:rounded-t-[0.6rem] bg-white sm:rounded-t-[0.9rem]">
          {children}
        </div>
      </div>
      {/* Base */}
      <div className="relative hidden lg:flex mx-[-3%] h-2.5 rounded-b-2xl bg-gradient-to-b from-[#e4e4e4] to-[#c9c9c9] sm:h-3.5">
        <div className="absolute left-1/2 top-0 h-1 w-1/6 -translate-x-1/2 rounded-b-md bg-[#b5b5b5]" />
      </div>
    </div>
  );
}

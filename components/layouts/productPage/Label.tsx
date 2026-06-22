export function Label({ text }: { text: string }) {
  return (
    <span className="font-sans text-[0.72rem] font-bold text-teal-600 tracking-[0.1em] uppercase">
      {text}
    </span>
  );
}

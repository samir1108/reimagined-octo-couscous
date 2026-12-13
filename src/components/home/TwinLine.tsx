import { useTwinReading } from "@/hooks/useTwinReading";

/**
 * The one line the Personal Twin has earned the right to say.
 *
 * Renders nothing until the Twin has enough evidence for a real decision, so a
 * brand-new reader sees no claim rather than a confident guess dressed in the
 * app's voice.
 */
export default function TwinLine() {
  const { reading } = useTwinReading();
  if (!reading) return null;
  return (
    <p className="mx-auto max-w-md text-center font-body text-[12.5px] leading-relaxed text-white/55">
      {reading}
    </p>
  );
}
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Sound194Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Resonance 5" detail="Follow the fading edge." />;
}
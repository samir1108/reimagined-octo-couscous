import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Sound134Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Resonance 2" detail="Follow the fading edge." />;
}
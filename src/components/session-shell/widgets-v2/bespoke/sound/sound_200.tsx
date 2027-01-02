import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Sound200Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Tone 6" detail="Follow the fading edge." />;
}
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Breath189Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Ocean Breath 5" detail="Let attention rest here." />;
}
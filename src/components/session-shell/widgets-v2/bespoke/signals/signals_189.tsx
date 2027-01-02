import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Signals189Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Vital 5" detail="Track it honestly." />;
}
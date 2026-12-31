import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Devotion151Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Grace 3" detail="Repeat gently." />;
}
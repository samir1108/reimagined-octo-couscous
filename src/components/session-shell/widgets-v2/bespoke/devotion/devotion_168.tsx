import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Devotion168Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Bhakti 4" detail="One small turning." />;
}
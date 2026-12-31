import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Devotion108Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Bhakti" detail="One small turning." />;
}
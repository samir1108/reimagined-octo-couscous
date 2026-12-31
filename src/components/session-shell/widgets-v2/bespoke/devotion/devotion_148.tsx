import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Devotion148Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Bhakti 3" detail="Let the heart lead." />;
}
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Devotion196Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Reverence 5" detail="Let the heart lead." />;
}
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Devotion118Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Ritual" detail="Let the heart lead." />;
}
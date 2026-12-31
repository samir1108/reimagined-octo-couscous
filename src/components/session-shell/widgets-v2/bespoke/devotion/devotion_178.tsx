import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Devotion178Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Ritual 4" detail="Let the heart lead." />;
}
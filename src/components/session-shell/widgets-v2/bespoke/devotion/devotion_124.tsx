import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Devotion124Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Arati 2" detail="Let the heart lead." />;
}
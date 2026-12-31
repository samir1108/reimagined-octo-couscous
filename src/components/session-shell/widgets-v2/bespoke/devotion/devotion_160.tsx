import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Devotion160Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Mantra 4" detail="Let the heart lead." />;
}
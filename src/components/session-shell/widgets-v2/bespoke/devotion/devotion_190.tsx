import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Devotion190Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Faith 5" detail="Let the heart lead." />;
}
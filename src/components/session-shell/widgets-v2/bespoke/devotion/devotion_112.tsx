import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Devotion112Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Blessing" detail="Let the heart lead." />;
}
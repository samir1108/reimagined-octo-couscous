import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Devotion172Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Blessing 4" detail="Let the heart lead." />;
}
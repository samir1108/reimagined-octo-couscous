import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Devotion202Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Offering 6" detail="Let the heart lead." />;
}
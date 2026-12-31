import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Devotion142Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Offering 3" detail="Let the heart lead." />;
}
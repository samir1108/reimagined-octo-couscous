import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Integration180Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Summary 5" detail="Close it gently." />;
}
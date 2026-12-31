import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Integration156Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Unify 3" detail="Close it gently." />;
}
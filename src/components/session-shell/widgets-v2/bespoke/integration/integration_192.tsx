import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Integration192Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Weave 5" detail="Close it gently." />;
}
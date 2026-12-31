import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Integration108Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Reflect" detail="Close it gently." />;
}
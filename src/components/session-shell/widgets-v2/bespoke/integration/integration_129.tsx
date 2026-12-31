import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Integration129Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Consolidate 2" detail="The sitting is complete." />;
}
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Integration189Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Consolidate 5" detail="The sitting is complete." />;
}
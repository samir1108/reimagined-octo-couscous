import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Sound132Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Melody 2" detail="No need to name it." />;
}
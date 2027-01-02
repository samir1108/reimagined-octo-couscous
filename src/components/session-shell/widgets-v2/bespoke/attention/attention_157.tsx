import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Attention157Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Awake 3" detail="Let attention rest here." />;
}
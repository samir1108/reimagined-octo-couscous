import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Relational130Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Intimacy 2" detail="Say it with care." />;
}
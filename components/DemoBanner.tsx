import { FlaskConical } from "lucide-react";
import { isDemoMode } from "@/lib/supabase/env";

export default function DemoBanner() {
  if (!isDemoMode) return null;
  return (
    <div className="bg-amber-400 px-4 py-2 text-center text-[13px] font-medium text-[#10131f]">
      <FlaskConical className="mr-1.5 inline h-4 w-4 align-[-2px]" aria-hidden />
      Demo mode — showing fictional sample places and reports. Nothing you submit is saved.
      Add Supabase env vars to go live (see README).
    </div>
  );
}

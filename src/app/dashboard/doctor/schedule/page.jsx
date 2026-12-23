import DoctorScheduleManager from "./component/DoctorScheduleManager";

// Client-side AuthGuard intentionally withholds protected segments until auth resolves
export const instant = false;

export const metadata = {
  title: "My Schedule | MediCare Doctor",
  description: "Set your weekly consultation days, time slots, and off days.",
};

export default function DoctorSchedulePage() {
  return <DoctorScheduleManager />;
}

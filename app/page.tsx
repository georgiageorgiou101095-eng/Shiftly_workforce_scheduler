import type { Metadata } from "next";
import { ShiftlyApp } from "./ShiftlyApp";

export const metadata: Metadata = {
  title: "Shiftly — Team scheduling, without the chaos",
  description: "A production-minded workforce scheduling dashboard with conflict detection, time-off workflows and team analytics.",
};

export default function Home() {
  return <ShiftlyApp />;
}

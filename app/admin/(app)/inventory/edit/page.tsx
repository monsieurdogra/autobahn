import { Suspense } from "react";
import { EditVehicle } from "@/components/admin/core";

export const metadata = { title: "Edit vehicle · Admin" };

export default function Page() {
  return <Suspense><EditVehicle /></Suspense>;
}

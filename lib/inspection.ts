import {
  CarIcon, DropIcon, EngineIcon, FileCheckIcon, PaletteIcon, ShieldCheckIcon, SteeringIcon, TyreIcon, BoltIcon, WrenchIcon,
} from "@/components/shared/icons";

/** The showroom's own inspection process, word for word as they gave it (2026-12-08). */
export const INSPECTION_INTRO = "Every car we procure goes through these checks before it is offered for sale.";

export const INSPECTION = [
  { id: "paperwork", title: "Paperwork check", icon: FileCheckIcon, body: "We verify the RC, ownership, insurance, loan clearance, road tax and pending traffic fines against government records." },
  { id: "history", title: "Brand service history", icon: WrenchIcon, body: "We get the car's full service history from the brand's authorised showroom or service centre, and have the car checked if needed." },
  { id: "body", title: "Body and paint", icon: PaletteIcon, body: "We inspect every panel for accident repairs, repainting and rust. We check the aprons, fenders and pillars closely for welding or repair, because damage there points to structural damage from a major accident." },
  { id: "flood", title: "Flood damage check", icon: DropIcon, body: "We look under the carpets, seats and dashboard for any sign of water damage, and check the gearbox oil for water contamination." },
  { id: "engine", title: "Engine and gearbox", icon: EngineIcon, body: "We start the car from cold and check for smoke, leaks, unusual noises and the condition of the oil and coolant." },
  { id: "underbody", title: "Underbody", icon: CarIcon, body: "We check the chassis, suspension mounts and exhaust from below." },
  { id: "interior", title: "Interior and electricals", icon: BoltIcon, body: "We test the AC, windows, locks, lights, infotainment and dashboard warning lights." },
  { id: "tyres", title: "Tyres, brakes and suspension", icon: TyreIcon, body: "We check tread depth, brake wear, shock absorbers and steering." },
  { id: "drive", title: "Test drive", icon: SteeringIcon, body: "We road-test it in city traffic." },
  { id: "approval", title: "Final approval", icon: ShieldCheckIcon, body: "Our manager reviews the inspection report. Only cars that pass are bought, serviced and put on sale." },
] as const;


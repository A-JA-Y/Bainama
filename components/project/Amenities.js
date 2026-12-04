import {
  ArrowUpDown,
  Baby,
  Bike,
  BookOpen,
  Briefcase,
  Bus,
  Car,
  CircleCheck,
  Clapperboard,
  Coffee,
  ConciergeBell,
  Dices,
  Droplets,
  Dumbbell,
  Fence,
  FireExtinguisher,
  Flag,
  Flame,
  Flower2,
  Footprints,
  Gamepad2,
  HeartPulse,
  House,
  Martini,
  PartyPopper,
  PawPrint,
  Phone,
  PlugZap,
  Recycle,
  ShieldCheck,
  ShoppingBasket,
  Sparkles,
  Stethoscope,
  Sun,
  Telescope,
  Theater,
  Trees,
  Trophy,
  Users,
  UtensilsCrossed,
  Waves,
  Wifi,
  Zap,
} from "lucide-react";

// Ordered: the first pattern that matches an amenity name picks its icon.
const ICONS = [
  [/fire ?fighting|fire safety/i, FireExtinguisher],
  [/ev charg/i, PlugZap],
  [/pool|jacuzzi|aqua|plunge|flow ride|waterfall/i, Waves],
  [/gym|fitness|zumba|aerobic|pilates/i, Dumbbell],
  [/yoga|meditat|wellness|healing|reflexolog|longevity/i, Flower2],
  [/\bspa\b|sauna|steam|massage|salon/i, Sparkles],
  [/security|cctv|access control|gated/i, ShieldCheck],
  [/power|led lighting|energy/i, Zap],
  [/solar/i, Sun],
  [/lift|elevator/i, ArrowUpDown],
  [/parking|car wash/i, Car],
  [/cycl/i, Bike],
  [/jog|walk|trail|track|strolling|athletic/i, Footprints],
  [/golf|putting/i, Flag],
  [/tennis|badminton|squash|pickleball|padel|paddle|basketball|football|futsal|cricket|court|sport|skating|climbing|bowling/i, Trophy],
  [/kid|child|play area|creche|teen|tree house/i, Baby],
  [/billiard|snooker|indoor game|table tennis|carrom|chess|cards|arcade/i, Gamepad2],
  [/amphitheatre|amphitheater|stepped seating/i, Theater],
  [/theatre|theater|cinema|av room/i, Clapperboard],
  [/library|reading/i, BookOpen],
  [/cafe|\btea\b|coffee/i, Coffee],
  [/restaurant|dining|kitchen|chef|bbq|barbecue/i, UtensilsCrossed],
  [/firepit|fireside/i, Flame],
  [/\bbar\b|jazz|karaoke|lounge/i, Martini],
  [/co-?working|business/i, Briefcase],
  [/banquet|party|multipurpose hall|community hall/i, PartyPopper],
  [/club/i, House],
  [/senior/i, Users],
  [/\bpet/i, PawPrint],
  [/rain ?water|water supply|water body|koi|fountain/i, Droplets],
  [/sewage|waste|stp/i, Recycle],
  [/garden|lawn|park|green|forest|orchard|landscap|gazebo|miyawaki|cabana|deck/i, Trees],
  [/wi-?fi/i, Wifi],
  [/intercom|video door/i, Phone],
  [/concierge|butler|housekeeping|management/i, ConciergeBell],
  [/medical|clinic|health/i, Stethoscope],
  [/observ|stargaz/i, Telescope],
  [/shuttle|bus/i, Bus],
  [/store|shop|convenience/i, ShoppingBasket],
  [/fence|boundary/i, Fence],
  [/game/i, Dices],
  [/heart|cardio/i, HeartPulse],
];

export function amenityIcon(name) {
  return ICONS.find(([pattern]) => pattern.test(name))?.[1] || CircleCheck;
}

const VISIBLE = 16;

export default function Amenities({ amenities }) {
  if (!amenities?.length) return null;
  const item = (name) => {
    const Icon = amenityIcon(name);
    return (
      <li key={name} className="amenity">
        <Icon size={34} strokeWidth={1.4} aria-hidden="true" />
        <span>{name}</span>
      </li>
    );
  };
  return (
    <>
      <ul className="amenity-grid">{amenities.slice(0, VISIBLE).map(item)}</ul>
      {amenities.length > VISIBLE ? (
        <details className="more">
          <summary>Show all {amenities.length} amenities</summary>
          <ul className="amenity-grid">{amenities.slice(VISIBLE).map(item)}</ul>
        </details>
      ) : null}
    </>
  );
}

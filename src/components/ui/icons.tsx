import type { ReactNode, SVGProps } from 'react'

type IconProps = SVGProps<SVGSVGElement>

function base(children: ReactNode, props: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {children}
    </svg>
  )
}

export function BriefcaseIcon(props: IconProps) {
  return base(
    <>
      <rect x="2.5" y="7" width="19" height="13" rx="2" />
      <path d="M8 7V5.5A1.5 1.5 0 0 1 9.5 4h5A1.5 1.5 0 0 1 16 5.5V7" />
      <path d="M2.5 13h19" />
    </>,
    props,
  )
}

export function LaptopIcon(props: IconProps) {
  return base(
    <>
      <rect x="4" y="4.5" width="16" height="10.5" rx="1.5" />
      <path d="M2 19.5h20" />
      <path d="M9 19.5l.6-2h4.8l.6 2" />
    </>,
    props,
  )
}

export function TrendingUpIcon(props: IconProps) {
  return base(
    <>
      <path d="M3 17l6-6 4 4 7-8" />
      <path d="M15 7h5v5" />
    </>,
    props,
  )
}

export function GiftIcon(props: IconProps) {
  return base(
    <>
      <rect x="3" y="9" width="18" height="4" />
      <rect x="4.5" y="13" width="15" height="7.5" />
      <path d="M12 9v11.5" />
      <path d="M12 9C10.5 6 8 5 7 6.5S8 9 12 9Z" />
      <path d="M12 9c1.5-3 4-4 5-2.5S16 9 12 9Z" />
    </>,
    props,
  )
}

export function PlusCircleIcon(props: IconProps) {
  return base(
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 8v8M8 12h8" />
    </>,
    props,
  )
}

export function HomeIcon(props: IconProps) {
  return base(
    <>
      <path d="M3.5 11.5 12 4l8.5 7.5" />
      <path d="M5.5 10v9.5h13V10" />
      <path d="M9.5 19.5V14h5v5.5" />
    </>,
    props,
  )
}

export function UtensilsIcon(props: IconProps) {
  return base(
    <>
      <path d="M6 3v8a1.5 1.5 0 0 0 3 0V3" />
      <path d="M7.5 11v10" />
      <path d="M16.5 3c-1.5 0-2.5 2-2.5 5s1 5 2.5 5v8" />
    </>,
    props,
  )
}

export function CarIcon(props: IconProps) {
  return base(
    <>
      <path d="M4 16V12l2-5h12l2 5v4" />
      <path d="M4 16h16v2.5a1 1 0 0 1-1 1h-1.5a1 1 0 0 1-1-1V17h-9v1.5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V16Z" />
      <circle cx="7.5" cy="16" r="1.2" />
      <circle cx="16.5" cy="16" r="1.2" />
    </>,
    props,
  )
}

export function ShoppingBagIcon(props: IconProps) {
  return base(
    <>
      <path d="M5.5 8h13l1 12.5h-15Z" />
      <path d="M8.5 8V6a3.5 3.5 0 0 1 7 0v2" />
    </>,
    props,
  )
}

export function FilmIcon(props: IconProps) {
  return base(
    <>
      <rect x="3" y="4.5" width="18" height="15" rx="1.5" />
      <path d="M7.5 4.5v15M16.5 4.5v15M3 9h4.5M16.5 9H21M3 15h4.5M16.5 15H21" />
    </>,
    props,
  )
}

export function ZapIcon(props: IconProps) {
  return base(<path d="M13 3 4 14h7l-1 7 9-11h-7l1-7Z" />, props)
}

export function HeartIcon(props: IconProps) {
  return base(
    <path d="M12 20.5s-7.5-4.6-9.8-9.2C.7 8 2.3 4.8 5.6 4.2c2-.4 3.8.6 4.4 2 .6-1.4 2.4-2.4 4.4-2 3.3.6 4.9 3.8 3.4 7.1-2.3 4.6-9.8 9.2-9.8 9.2Z" />,
    props,
  )
}

export function BookIcon(props: IconProps) {
  return base(
    <>
      <path d="M4 4.5h7A2.5 2.5 0 0 1 13.5 7v13A2.5 2.5 0 0 0 11 18H4Z" />
      <path d="M20 4.5h-7A2.5 2.5 0 0 0 10.5 7v13A2.5 2.5 0 0 1 13 18h7Z" />
    </>,
    props,
  )
}

export function PlaneIcon(props: IconProps) {
  return base(
    <path d="M21 15.5 13.5 11 15 4l-2-1-4 6.5-5-1.5-1.5 1.5 4.5 3L4.5 16l.5 2 3-1 1.5 3 1.5-1 .5-4.5 6-2Z" />,
    props,
  )
}

export function MoreHorizontalIcon(props: IconProps) {
  return base(
    <>
      <circle cx="5" cy="12" r="1.4" />
      <circle cx="12" cy="12" r="1.4" />
      <circle cx="19" cy="12" r="1.4" />
    </>,
    props,
  )
}

export const CATEGORY_ICONS = {
  briefcase: BriefcaseIcon,
  laptop: LaptopIcon,
  'trending-up': TrendingUpIcon,
  gift: GiftIcon,
  'plus-circle': PlusCircleIcon,
  home: HomeIcon,
  utensils: UtensilsIcon,
  car: CarIcon,
  'shopping-bag': ShoppingBagIcon,
  film: FilmIcon,
  zap: ZapIcon,
  heart: HeartIcon,
  book: BookIcon,
  plane: PlaneIcon,
  'more-horizontal': MoreHorizontalIcon,
} as const

export type CategoryIconName = keyof typeof CATEGORY_ICONS

export function GridIcon(props: IconProps) {
  return base(
    <>
      <rect x="3.5" y="3.5" width="7.5" height="7.5" rx="1.5" />
      <rect x="13" y="3.5" width="7.5" height="7.5" rx="1.5" />
      <rect x="3.5" y="13" width="7.5" height="7.5" rx="1.5" />
      <rect x="13" y="13" width="7.5" height="7.5" rx="1.5" />
    </>,
    props,
  )
}

export function ListIcon(props: IconProps) {
  return base(
    <>
      <path d="M8 6h13M8 12h13M8 18h13" />
      <circle cx="3.5" cy="6" r="1.2" fill="currentColor" />
      <circle cx="3.5" cy="12" r="1.2" fill="currentColor" />
      <circle cx="3.5" cy="18" r="1.2" fill="currentColor" />
    </>,
    props,
  )
}

export function TagIcon(props: IconProps) {
  return base(
    <>
      <path d="M11.5 3.5h5.8a1.2 1.2 0 0 1 1.2 1.2v5.8a1.5 1.5 0 0 1-.44 1.06l-8 8a1.5 1.5 0 0 1-2.12 0l-5.56-5.56a1.5 1.5 0 0 1 0-2.12l8-8a1.5 1.5 0 0 1 1.06-.44Z" />
      <circle cx="15.5" cy="8.5" r="1.3" fill="currentColor" stroke="none" />
    </>,
    props,
  )
}

export function SunIcon(props: IconProps) {
  return base(
    <>
      <circle cx="12" cy="12" r="4.2" />
      <path d="M12 3v2.2M12 18.8V21M4.6 4.6l1.5 1.5M17.9 17.9l1.5 1.5M3 12h2.2M18.8 12H21M4.6 19.4l1.5-1.5M17.9 6.1l1.5-1.5" />
    </>,
    props,
  )
}

export function MoonIcon(props: IconProps) {
  return base(<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5Z" />, props)
}

export function PlusIcon(props: IconProps) {
  return base(<path d="M12 5v14M5 12h14" />, props)
}

export function XIcon(props: IconProps) {
  return base(<path d="M6 6l12 12M18 6 6 18" />, props)
}

export function TrashIcon(props: IconProps) {
  return base(
    <>
      <path d="M4 7h16" />
      <path d="M9 7V4.5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1V7" />
      <path d="M6 7l1 13a1.5 1.5 0 0 0 1.5 1.4h7a1.5 1.5 0 0 0 1.5-1.4L18 7" />
      <path d="M10 11v6M14 11v6" />
    </>,
    props,
  )
}

export function PencilIcon(props: IconProps) {
  return base(
    <>
      <path d="M4 20l.8-3.6L15.4 6a2 2 0 0 1 2.8 0l1 1a2 2 0 0 1 0 2.8L8.6 20.6Z" />
      <path d="M13.5 7.5l3 3" />
    </>,
    props,
  )
}

export function CopyIcon(props: IconProps) {
  return base(
    <>
      <rect x="8.5" y="8.5" width="12" height="12" rx="1.5" />
      <path d="M15.5 8.5V5.5a1.5 1.5 0 0 0-1.5-1.5H5.5A1.5 1.5 0 0 0 4 5.5v8.5A1.5 1.5 0 0 0 5.5 15.5h3" />
    </>,
    props,
  )
}

export function SearchIcon(props: IconProps) {
  return base(
    <>
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="M20 20l-4.8-4.8" />
    </>,
    props,
  )
}

export function ChevronDownIcon(props: IconProps) {
  return base(<path d="M6 9l6 6 6-6" />, props)
}

export function MenuIcon(props: IconProps) {
  return base(<path d="M4 6h16M4 12h16M4 18h16" />, props)
}

export function ArrowUpIcon(props: IconProps) {
  return base(<path d="M12 19V5M6 11l6-6 6 6" />, props)
}

export function ArrowDownIcon(props: IconProps) {
  return base(<path d="M12 5v14M6 13l6 6 6-6" />, props)
}

export function AlertTriangleIcon(props: IconProps) {
  return base(
    <>
      <path d="M12 3.5 22 20.5H2Z" />
      <path d="M12 10v4" />
      <circle cx="12" cy="17.2" r="0.9" fill="currentColor" stroke="none" />
    </>,
    props,
  )
}

export function DownloadIcon(props: IconProps) {
  return base(
    <>
      <path d="M12 3v12.5M8 11.5l4 4 4-4" />
      <path d="M4.5 17v2a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-2" />
    </>,
    props,
  )
}

export function WalletIcon(props: IconProps) {
  return base(
    <>
      <path d="M21 12V7H5a2 2 0 0 1 0-4h14v4" />
      <path d="M3 5v14a2 2 0 0 0 2 2h16v-5" />
      <path d="M18 12a2 2 0 0 0 0 4h4v-4Z" />
    </>,
    props,
  )
}

export function TargetIcon(props: IconProps) {
  return base(
    <>
      <circle cx="12" cy="12" r="8.5" />
      <circle cx="12" cy="12" r="4.5" />
      <circle cx="12" cy="12" r="0.8" fill="currentColor" stroke="none" />
    </>,
    props,
  )
}

export function ChevronLeftIcon(props: IconProps) {
  return base(<path d="M15 6l-6 6 6 6" />, props)
}

export function ChevronRightIcon(props: IconProps) {
  return base(<path d="M9 6l6 6-6 6" />, props)
}

import type { SVGProps } from 'react'

const base: SVGProps<SVGSVGElement> = { width: 24, height: 24, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true }

export const HomeIcon = (p: SVGProps<SVGSVGElement>) => <svg {...base} {...p}><path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z" /></svg>
export const BudgetIcon = (p: SVGProps<SVGSVGElement>) => <svg {...base} {...p}><circle cx="12" cy="12" r="9" /><path d="M12 3v9l6.4 6.4" /></svg>
export const ListIcon = (p: SVGProps<SVGSVGElement>) => <svg {...base} {...p}><path d="M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01" /></svg>
export const CalendarIcon = (p: SVGProps<SVGSVGElement>) => <svg {...base} {...p}><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /></svg>
export const MoreIcon = (p: SVGProps<SVGSVGElement>) => <svg {...base} {...p}><circle cx="5" cy="12" r="1.2" /><circle cx="12" cy="12" r="1.2" /><circle cx="19" cy="12" r="1.2" /></svg>
export const PlusIcon = (p: SVGProps<SVGSVGElement>) => <svg {...base} strokeWidth={2.2} {...p}><path d="M12 5v14M5 12h14" /></svg>
export const ChevronRightIcon = (p: SVGProps<SVGSVGElement>) => <svg {...base} width={20} height={20} {...p}><path d="m9 6 6 6-6 6" /></svg>
export const CloseIcon = (p: SVGProps<SVGSVGElement>) => <svg {...base} width={20} height={20} {...p}><path d="M6 6l12 12M18 6 6 18" /></svg>

/* v2.2 — lucide@0.460 equivalents used by the mocks. */
const lu: SVGProps<SVGSVGElement> = { ...base, strokeWidth: 1.75 }
type P = SVGProps<SVGSVGElement>
export const LuHome = (p: P) => <svg {...lu} {...p}><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><path d="M9 22V12h6v10" /></svg>
export const LuWallet = (p: P) => <svg {...lu} {...p}><path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1" /><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4" /></svg>
export const LuArrowLeftRight = (p: P) => <svg {...lu} {...p}><path d="M8 3 4 7l4 4" /><path d="M4 7h16" /><path d="m16 21 4-4-4-4" /><path d="M20 17H4" /></svg>
export const LuCalendarDays = (p: P) => <svg {...lu} {...p}><rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4M8 2v4M3 10h18M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01M16 18h.01" /></svg>
export const LuLayoutGrid = (p: P) => <svg {...lu} {...p}><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /></svg>
export const LuPlus = (p: P) => <svg {...lu} {...p}><path d="M5 12h14M12 5v14" /></svg>
export const LuArrowUpRight = (p: P) => <svg {...lu} {...p}><path d="M7 7h10v10M7 17 17 7" /></svg>
export const LuEye = (p: P) => <svg {...lu} {...p}><path d="M2.06 12.35a1 1 0 0 1 0-.7 10.75 10.75 0 0 1 19.88 0 1 1 0 0 1 0 .7 10.75 10.75 0 0 1-19.88 0" /><circle cx="12" cy="12" r="3" /></svg>
export const LuEyeOff = (p: P) => <svg {...lu} {...p}><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" /><path d="M6.61 6.61A13.53 13.53 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" /><path d="M14.12 14.12a3 3 0 1 1-4.24-4.24" /><path d="m2 2 20 20" /></svg>
export const LuFingerprint = (p: P) => <svg {...lu} {...p}><path d="M12 10a2 2 0 0 0-2 2c0 1.02-.1 2.51-.26 4" /><path d="M14 13.12c0 2.38 0 6.38-1 8.88" /><path d="M17.29 21.02c.12-.6.43-2.3.5-3.02" /><path d="M2 12a10 10 0 0 1 18-6" /><path d="M2 16h.01" /><path d="M21.8 16c.2-2 .131-5.354 0-6" /><path d="M5 19.5C5.5 18 6 15 6 12a6 6 0 0 1 .34-2" /><path d="M8.65 22c.21-.66.45-1.32.57-2" /><path d="M9 6.8a6 6 0 0 1 9 5.2v2" /></svg>
export const LuShieldAlert = (p: P) => <svg {...lu} {...p}><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" /><path d="M12 8v4M12 16h.01" /></svg>
export const LuShieldCheck = (p: P) => <svg {...lu} {...p}><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" /><path d="m9 12 2 2 4-4" /></svg>
export const LuBell = (p: P) => <svg {...lu} {...p}><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" /><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" /></svg>
export const LuChevronDown = (p: P) => <svg {...lu} {...p}><path d="m6 9 6 6 6-6" /></svg>
export const LuLock = (p: P) => <svg {...lu} {...p}><rect x="3" y="11" width="18" height="11" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></svg>
export const LuSmartphone = (p: P) => <svg {...lu} {...p}><rect x="5" y="2" width="14" height="20" rx="2" /><path d="M12 18h.01" /></svg>
export const LuCalendar = (p: P) => <svg {...lu} {...p}><rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" /></svg>
export const LuChevronsUpDown = (p: P) => <svg {...lu} {...p}><path d="m7 15 5 5 5-5" /><path d="m7 9 5-5 5 5" /></svg>
export const LuArrowLeft = (p: P) => <svg {...lu} {...p}><path d="m12 19-7-7 7-7" /><path d="M19 12H5" /></svg>
export const LuSearch = (p: P) => <svg {...lu} {...p}><circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" /></svg>
export const LuCreditCard = (p: P) => <svg {...lu} {...p}><rect x="2" y="5" width="20" height="14" rx="2" /><path d="M2 10h20" /></svg>
export const LuCheck = (p: P) => <svg {...lu} {...p}><path d="M20 6 9 17l-5-5" /></svg>
export const LuCircleCheck = (p: P) => <svg {...lu} {...p}><circle cx="12" cy="12" r="10" /><path d="m9 12 2 2 4-4" /></svg>
export const LuListTodo = (p: P) => <svg {...lu} {...p}><rect x="3" y="5" width="6" height="6" rx="1" /><path d="m3 17 2 2 4-4" /><path d="M13 6h8M13 12h8M13 18h8" /></svg>
export const LuMoon = (p: P) => <svg {...lu} {...p}><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" /></svg>
export const LuSun = (p: P) => <svg {...lu} {...p}><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" /></svg>
export const LuLogOut = (p: P) => <svg {...lu} {...p}><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><path d="m16 17 5-5-5-5" /><path d="M21 12H9" /></svg>
export const LuDatabase = (p: P) => <svg {...lu} {...p}><ellipse cx="12" cy="5" rx="9" ry="3" /><path d="M3 5v14a9 3 0 0 0 18 0V5" /><path d="M3 12a9 3 0 0 0 18 0" /></svg>
export const LuSettings = (p: P) => <svg {...lu} {...p}><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" /><circle cx="12" cy="12" r="3" /></svg>
export const LuChevronRight = (p: P) => <svg {...lu} {...p}><path d="m9 18 6-6-6-6" /></svg>

/* Category glyph set — lucide-style strokes matching API IconName values. */
export const LuShoppingCart = (p: P) => <svg {...lu} {...p}><circle cx="8" cy="21" r="1" /><circle cx="19" cy="21" r="1" /><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" /></svg>
export const LuBus = (p: P) => <svg {...lu} {...p}><path d="M8 6v6M16 6v6M2 12h20v6a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2z" /><path d="M4 18v2M20 18v2M4 6a8 4 0 0 1 16 0" /><circle cx="7.5" cy="15.5" r="0.5" fill="currentColor" stroke="none" /><circle cx="16.5" cy="15.5" r="0.5" fill="currentColor" stroke="none" /></svg>
export const LuUtensils = (p: P) => <svg {...lu} {...p}><path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2" /><path d="M7 2v20" /><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7" /></svg>
export const LuLightbulb = (p: P) => <svg {...lu} {...p}><path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5" /><path d="M9 18h6M10 22h4" /></svg>
export const LuHeartPulse = (p: P) => <svg {...lu} {...p}><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" /><path d="M3.22 12H9.5l.5-1 2 4.5 2-7 1.5 3.5h5.27" /></svg>
export const LuPartyPopper = (p: P) => <svg {...lu} {...p}><path d="M5.8 11.3 2 22l10.7-3.79" /><path d="M4 3h.01M22 8h.01M15 2h.01M22 20h.01M22 2l-2.24.75a2.9 2.9 0 0 0-1.96 3.12v0c.1.86-.57 1.63-1.45 1.63h-.38c-.86 0-1.6.6-1.76 1.44L14 10" /><path d="m22 13-1.67-2.6a2.18 2.18 0 0 0-2.1-1.03l0 0c-.6.07-1.2-.27-1.48-.8L16 8" /></svg>
export const LuDumbbell = (p: P) => <svg {...lu} {...p}><path d="M14.4 14.4 9.6 9.6" /><path d="M18.657 21.414l-1.414-1.414a2 2 0 0 1 0-2.828l-1.414-1.414a2 2 0 0 1-2.828 0L9.6 9.6" /><path d="m21.414 18.657-1.414-1.414" /><path d="M5.343 2.586l1.414 1.414a2 2 0 0 1 0 2.828l1.414 1.414a2 2 0 0 1 2.828 0L14.4 14.4" /><path d="m2.586 5.343 1.414 1.414" /></svg>
export const LuBookOpen = (p: P) => <svg {...lu} {...p}><path d="M12 7v14" /><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z" /></svg>
export const LuShirt = (p: P) => <svg {...lu} {...p}><path d="M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23z" /></svg>
export const LuPiggyBank = (p: P) => <svg {...lu} {...p}><path d="M19 5c-1.5 0-2.8 1.4-3 2-3.5-1.5-11-.3-11 5 0 1.8 0 3 2 4.5V20h4v-2h3v2h4v-4c1-.5 1.7-1 2-2h2v-4h-2c0-1-.5-1.5-1-2V5z" /><path d="M2 9v1c0 1.1.9 2 2 2h1" /><path d="M16 11h.01" /></svg>
export const LuTag = (p: P) => <svg {...lu} {...p}><path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z" /><circle cx="7.5" cy="7.5" r=".5" fill="currentColor" stroke="none" /></svg>
export const LuGraduationCap = (p: P) => <svg {...lu} {...p}><path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z" /><path d="M22 10v6" /><path d="M6 12.5V16a6 3 0 0 0 12 0v-3.5" /></svg>
export const LuUsers = (p: P) => <svg {...lu} {...p}><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></svg>

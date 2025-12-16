export type VisitorStatus = "registered" | "active" | "paused" | "finished"
export type UserRole = "admin" | "worker" | "customer" | "super_admin"
export type TimePackage = "30min" | "1hour" | "2hours" | "3hours" | "allday"

export interface Child {
  name: string
  age: number
  allergies?: string
  specialNeeds?: string
}

export interface Guardian {
  name: string
  phone: string
  email?: string
  relationship: string
}

export interface TimePackageOption {
  id: TimePackage
  name: string
  minutes: number
  price: number
  description: string
  popular?: boolean
}

export interface Visitor {
  id: string
  child: Child
  guardian: Guardian
  timePackage: TimePackage
  totalMinutes: number
  remainingMinutes: number
  initialMinutes: number
  registrationDate: Date
  sessionStarted?: Date
  status: VisitorStatus
  qrData: string
  paymentMethod: string
  soldBy: string
  whatsappSent5min: boolean
  speakerActivated5min: boolean
  recharges: number
  alertActive: boolean
}

export interface User {
  id: string
  username: string
  password: string
  role: UserRole
  createdAt: Date
  lastLogin?: Date
  active: boolean
}

export interface Purchase {
  id: string
  visitor: Visitor
  amount: number
  paymentMethod: string
  createdAt: Date
  status: "pending" | "completed" | "cancelled"
}

export interface WhatsAppNotification {
  id: string
  visitorId: string
  guardianPhone: string
  message: string
  sentAt: Date
  delivered: boolean
}

export interface CafeteriaProduct {
  id: string
  name: string
  description: string
  price: number
  category: string
  image?: string
  stock: number
  active: boolean
  createdAt: Date
}

export interface CafeteriaCategory {
  id: string
  name: string
  icon: string
  color: string
}

export interface CafeteriaSale {
  id: string
  products: { product: CafeteriaProduct; quantity: number; subtotal: number }[]
  total: number
  paymentMethod: string
  soldBy: string
  customerName?: string
  createdAt: Date
  invoiceNumber: string
}

export interface Camera {
  id: string
  name: string
  location: string
  connectionType: "manual" | "wifi" | "qr"
  url?: string
  ssid?: string
  qrData?: string
  active: boolean
  createdAt: Date
}

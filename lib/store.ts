"use client"

import { create } from "zustand"
import { persist } from "zustand/middleware"
import type {
  Visitor,
  User,
  Purchase,
  Child,
  Guardian,
  TimePackage,
  Camera,
  CafeteriaProduct,
  CafeteriaSale,
  CafeteriaCategory,
} from "./types"
import { MOCK_USERS, MOCK_VISITORS, MOCK_PURCHASES } from "./mock-data"

const DEFAULT_CATEGORIES: CafeteriaCategory[] = [
  { id: "1", name: "Bebidas", icon: "🥤", color: "#40c0dd" },
  { id: "2", name: "Snacks", icon: "🍿", color: "#fa804f" },
  { id: "3", name: "Helados", icon: "🍦", color: "#9c4eb3" },
  { id: "4", name: "Comidas", icon: "🍔", color: "#3dc9a1" },
  { id: "5", name: "Dulces", icon: "🍬", color: "#fdbf2c" },
]

interface StoreState {
  currentChild: Child | null
  currentGuardian: Guardian | null
  selectedTimePackage: TimePackage | null
  setChildInfo: (child: Child) => void
  setGuardianInfo: (guardian: Guardian) => void
  setTimePackage: (packageId: TimePackage) => void
  clearRegistration: () => void

  currentUser: User | null
  login: (username: string, password: string) => boolean
  logout: () => void
  changePassword: (userId: string, newPassword: string) => boolean

  visitors: Visitor[]
  addVisitor: (visitor: Visitor) => void
  updateVisitor: (id: string, updates: Partial<Visitor>) => void
  getActiveVisitors: () => Visitor[]
  getVisitorById: (id: string) => Visitor | undefined

  purchases: Purchase[]
  addPurchase: (purchase: Purchase) => void

  startSession: (visitorId: string) => void
  pauseSession: (visitorId: string) => void
  endSession: (visitorId: string) => void
  addTime: (visitorId: string, minutes: number) => void

  announcementMessage: string
  setAnnouncementMessage: (message: string) => void
  voiceSettings: {
    voiceName: string
    rate: number
    pitch: number
  }
  setVoiceSettings: (settings: { voiceName: string; rate: number; pitch: number }) => void
  timePackages: TimePackage[]
  addTimePackage: (pkg: TimePackage) => void
  updateTimePackage: (id: string, updates: Partial<TimePackage>) => void
  deleteTimePackage: (id: string) => void

  cameras: Camera[]
  addCamera: (camera: Camera) => void
  updateCamera: (id: string, updates: Partial<Camera>) => void
  deleteCamera: (id: string) => void
  getAllCameras: () => Camera[]

  users: User[]
  addUser: (user: User) => void
  updateUser: (id: string, updates: Partial<User>) => void
  deleteUser: (id: string) => void
  getAllUsers: () => User[]

  hasPermission: (action: string) => boolean

  cafeteriaProducts: CafeteriaProduct[]
  cafeteriaCategories: CafeteriaCategory[]
  cafeteriaSales: CafeteriaSale[]
  addCafeteriaProduct: (product: CafeteriaProduct) => void
  updateCafeteriaProduct: (id: string, updates: Partial<CafeteriaProduct>) => void
  deleteCafeteriaProduct: (id: string) => void
  addCafeteriaSale: (sale: CafeteriaSale) => void
  getCafeteriaSales: () => CafeteriaSale[]
  addCafeteriaCategory: (category: CafeteriaCategory) => void
  updateCafeteriaCategory: (id: string, updates: Partial<CafeteriaCategory>) => void
  deleteCafeteriaCategory: (id: string) => void
}

const SYNC_KEY = "parke-tr3s-global-sync-v2"

const syncDataGlobally = (data: {
  users: User[]
  purchases: Purchase[]
  visitors: Visitor[]
  cameras: Camera[]
  timePackages: any[]
  cafeteriaProducts: CafeteriaProduct[]
  cafeteriaSales: CafeteriaSale[]
  cafeteriaCategories: CafeteriaCategory[]
}) => {
  try {
    if (typeof window !== "undefined" && typeof localStorage !== "undefined") {
      const syncData = {
        ...data,
        syncedAt: new Date().toISOString(),
      }
      localStorage.setItem(SYNC_KEY, JSON.stringify(syncData))
      // Also trigger a storage event for other tabs
      window.dispatchEvent(
        new StorageEvent("storage", {
          key: SYNC_KEY,
          newValue: JSON.stringify(syncData),
        }),
      )
    }
  } catch (e) {
    // Silent fail
  }
}

const loadGlobalSync = (): any => {
  try {
    if (typeof window !== "undefined" && typeof localStorage !== "undefined") {
      const data = localStorage.getItem(SYNC_KEY)
      if (data) {
        return JSON.parse(data)
      }
    }
  } catch (e) {
    // Silent fail
  }
  return null
}

const mergeUsers = (persistedUsers: User[] | undefined, globalUsers: User[] | undefined): User[] => {
  const allUsers = new Map<string, User>()

  // Start with mock users
  MOCK_USERS.forEach((u) => allUsers.set(u.id, u))

  // Add global sync users
  if (globalUsers && Array.isArray(globalUsers)) {
    globalUsers.forEach((u) => allUsers.set(u.id, u))
  }

  // Add persisted users
  if (persistedUsers && Array.isArray(persistedUsers)) {
    persistedUsers.forEach((u) => {
      if (!u.id.startsWith("mock-")) {
        allUsers.set(u.id, u)
      }
    })
  }

  return Array.from(allUsers.values())
}

export const useStore = create<StoreState>()(
  persist(
    (set, get) => ({
      currentChild: null,
      currentGuardian: null,
      selectedTimePackage: null,

      setChildInfo: (child) => set({ currentChild: child }),
      setGuardianInfo: (guardian) => set({ currentGuardian: guardian }),
      setTimePackage: (packageId) => set({ selectedTimePackage: packageId }),
      clearRegistration: () =>
        set({
          currentChild: null,
          currentGuardian: null,
          selectedTimePackage: null,
        }),

      currentUser: null,

      login: (username, password) => {
        // First try to load from global sync
        const globalData = loadGlobalSync()
        let users = get().users

        // Merge with global users if available
        if (globalData?.users && Array.isArray(globalData.users)) {
          users = mergeUsers(users, globalData.users)
          set({ users })
        }

        const user = users.find((u) => u.username === username && u.password === password && u.active !== false)

        if (user) {
          set({ currentUser: user })
          return true
        }
        return false
      },

      logout: () => set({ currentUser: null }),

      changePassword: (userId, newPassword) => {
        const user = get().users.find((u) => u.id === userId)
        if (user) {
          const updatedUsers = get().users.map((u) =>
            u.id === userId ? { ...u, password: newPassword, updatedAt: new Date() } : u,
          )
          set({ users: updatedUsers })

          const currentUser = get().currentUser
          if (currentUser && currentUser.id === userId) {
            set({ currentUser: { ...currentUser, password: newPassword } })
          }

          syncDataGlobally({
            users: updatedUsers,
            purchases: get().purchases,
            visitors: get().visitors,
            cameras: get().cameras,
            timePackages: get().timePackages,
            cafeteriaProducts: get().cafeteriaProducts,
            cafeteriaSales: get().cafeteriaSales,
            cafeteriaCategories: get().cafeteriaCategories,
          })

          return true
        }
        return false
      },

      visitors: MOCK_VISITORS,

      addVisitor: (visitor) => {
        const newVisitors = [...get().visitors, visitor]
        set({ visitors: newVisitors })
        syncDataGlobally({
          users: get().users,
          purchases: get().purchases,
          visitors: newVisitors,
          cameras: get().cameras,
          timePackages: get().timePackages,
          cafeteriaProducts: get().cafeteriaProducts,
          cafeteriaSales: get().cafeteriaSales,
          cafeteriaCategories: get().cafeteriaCategories,
        })
      },

      updateVisitor: (id, updates) => {
        const updatedVisitors = get().visitors.map((v) => (v.id === id ? { ...v, ...updates } : v))
        set({ visitors: updatedVisitors })
        syncDataGlobally({
          users: get().users,
          purchases: get().purchases,
          visitors: updatedVisitors,
          cameras: get().cameras,
          timePackages: get().timePackages,
          cafeteriaProducts: get().cafeteriaProducts,
          cafeteriaSales: get().cafeteriaSales,
          cafeteriaCategories: get().cafeteriaCategories,
        })
      },

      getActiveVisitors: () => {
        return get().visitors.filter((v) => v.status === "active" || v.status === "paused")
      },

      getVisitorById: (id) => {
        return get().visitors.find((v) => v.id === id)
      },

      purchases: MOCK_PURCHASES,

      addPurchase: (purchase) => {
        const newPurchases = [...get().purchases, purchase]
        set({ purchases: newPurchases })
        syncDataGlobally({
          users: get().users,
          purchases: newPurchases,
          visitors: get().visitors,
          cameras: get().cameras,
          timePackages: get().timePackages,
          cafeteriaProducts: get().cafeteriaProducts,
          cafeteriaSales: get().cafeteriaSales,
          cafeteriaCategories: get().cafeteriaCategories,
        })
      },

      startSession: (visitorId) => {
        get().updateVisitor(visitorId, {
          status: "active",
          sessionStarted: new Date(),
        })
      },

      pauseSession: (visitorId) => {
        get().updateVisitor(visitorId, {
          status: "paused",
        })
      },

      endSession: (visitorId) => {
        get().updateVisitor(visitorId, {
          status: "finished",
          remainingMinutes: 0,
        })
      },

      addTime: (visitorId, minutes) => {
        const visitor = get().getVisitorById(visitorId)
        if (visitor) {
          get().updateVisitor(visitorId, {
            totalMinutes: visitor.totalMinutes + minutes,
            remainingMinutes: visitor.remainingMinutes + minutes,
            recharges: visitor.recharges + 1,
          })
        }
      },

      announcementMessage:
        "{{childName}} y {{guardianName}}, les faltan 5 minutos. Si desea seguir con la diversión, acérquese al puesto de información o ingreso para recargar más tiempo en el parque.",

      setAnnouncementMessage: (message) => set({ announcementMessage: message }),

      voiceSettings: {
        voiceName: "es-ES-Standard-A",
        rate: 0.9,
        pitch: 1.0,
      },

      setVoiceSettings: (settings) => set({ voiceSettings: settings }),

      timePackages: [
        { id: "1", name: "30 Minutos", minutes: 30, price: 15000, description: "Ideal para una visita rápida" },
        { id: "2", name: "1 Hora", minutes: 60, price: 25000, description: "Tiempo perfecto para disfrutar" },
        { id: "3", name: "2 Horas", minutes: 120, price: 40000, description: "Diversión extendida" },
        { id: "4", name: "3 Horas", minutes: 180, price: 55000, description: "Máxima diversión" },
      ],

      addTimePackage: (pkg) => {
        const newPackages = [...get().timePackages, pkg]
        set({ timePackages: newPackages })
        syncDataGlobally({
          users: get().users,
          purchases: get().purchases,
          visitors: get().visitors,
          cameras: get().cameras,
          timePackages: newPackages,
          cafeteriaProducts: get().cafeteriaProducts,
          cafeteriaSales: get().cafeteriaSales,
          cafeteriaCategories: get().cafeteriaCategories,
        })
      },

      updateTimePackage: (id, updates) => {
        const newPackages = get().timePackages.map((p) => (p.id === id ? { ...p, ...updates } : p))
        set({ timePackages: newPackages })
        syncDataGlobally({
          users: get().users,
          purchases: get().purchases,
          visitors: get().visitors,
          cameras: get().cameras,
          timePackages: newPackages,
          cafeteriaProducts: get().cafeteriaProducts,
          cafeteriaSales: get().cafeteriaSales,
          cafeteriaCategories: get().cafeteriaCategories,
        })
      },

      deleteTimePackage: (id) => {
        const newPackages = get().timePackages.filter((p) => p.id !== id)
        set({ timePackages: newPackages })
        syncDataGlobally({
          users: get().users,
          purchases: get().purchases,
          visitors: get().visitors,
          cameras: get().cameras,
          timePackages: newPackages,
          cafeteriaProducts: get().cafeteriaProducts,
          cafeteriaSales: get().cafeteriaSales,
          cafeteriaCategories: get().cafeteriaCategories,
        })
      },

      cameras: [],

      addCamera: (camera) => {
        const newCameras = [...get().cameras, camera]
        set({ cameras: newCameras })
        syncDataGlobally({
          users: get().users,
          purchases: get().purchases,
          visitors: get().visitors,
          cameras: newCameras,
          timePackages: get().timePackages,
          cafeteriaProducts: get().cafeteriaProducts,
          cafeteriaSales: get().cafeteriaSales,
          cafeteriaCategories: get().cafeteriaCategories,
        })
      },

      updateCamera: (id, updates) => {
        const newCameras = get().cameras.map((c) => (c.id === id ? { ...c, ...updates } : c))
        set({ cameras: newCameras })
        syncDataGlobally({
          users: get().users,
          purchases: get().purchases,
          visitors: get().visitors,
          cameras: newCameras,
          timePackages: get().timePackages,
          cafeteriaProducts: get().cafeteriaProducts,
          cafeteriaSales: get().cafeteriaSales,
          cafeteriaCategories: get().cafeteriaCategories,
        })
      },

      deleteCamera: (id) => {
        const newCameras = get().cameras.filter((c) => c.id !== id)
        set({ cameras: newCameras })
        syncDataGlobally({
          users: get().users,
          purchases: get().purchases,
          visitors: get().visitors,
          cameras: newCameras,
          timePackages: get().timePackages,
          cafeteriaProducts: get().cafeteriaProducts,
          cafeteriaSales: get().cafeteriaSales,
          cafeteriaCategories: get().cafeteriaCategories,
        })
      },

      getAllCameras: () => {
        return get().cameras
      },

      users: MOCK_USERS,

      addUser: (user) => {
        const newUsers = [...get().users, user]
        set({ users: newUsers })
        syncDataGlobally({
          users: newUsers,
          purchases: get().purchases,
          visitors: get().visitors,
          cameras: get().cameras,
          timePackages: get().timePackages,
          cafeteriaProducts: get().cafeteriaProducts,
          cafeteriaSales: get().cafeteriaSales,
          cafeteriaCategories: get().cafeteriaCategories,
        })
      },

      updateUser: (id, updates) => {
        const newUsers = get().users.map((u) => (u.id === id ? { ...u, ...updates } : u))
        set({ users: newUsers })
        syncDataGlobally({
          users: newUsers,
          purchases: get().purchases,
          visitors: get().visitors,
          cameras: get().cameras,
          timePackages: get().timePackages,
          cafeteriaProducts: get().cafeteriaProducts,
          cafeteriaSales: get().cafeteriaSales,
          cafeteriaCategories: get().cafeteriaCategories,
        })
      },

      deleteUser: (id) => {
        const newUsers = get().users.filter((u) => u.id !== id)
        set({ users: newUsers })
        syncDataGlobally({
          users: newUsers,
          purchases: get().purchases,
          visitors: get().visitors,
          cameras: get().cameras,
          timePackages: get().timePackages,
          cafeteriaProducts: get().cafeteriaProducts,
          cafeteriaSales: get().cafeteriaSales,
          cafeteriaCategories: get().cafeteriaCategories,
        })
      },

      getAllUsers: () => {
        return get().users
      },

      hasPermission: (action: string) => {
        const user = get().currentUser
        if (!user) return false

        if (user.role === "super_admin") return true

        if (user.role === "admin") {
          const adminActions = [
            "manage_workers",
            "manage_packages",
            "view_reports",
            "manage_cameras",
            "change_announcement",
            "view_cafeteria",
            "sell_cafeteria",
          ]
          return adminActions.includes(action)
        }

        if (user.role === "worker") {
          const workerActions = ["sell_tickets", "check_in", "sell_cafeteria"]
          return workerActions.includes(action)
        }

        return false
      },

      cafeteriaProducts: [],
      cafeteriaCategories: DEFAULT_CATEGORIES,
      cafeteriaSales: [],

      addCafeteriaProduct: (product) => {
        const newProducts = [...get().cafeteriaProducts, product]
        set({ cafeteriaProducts: newProducts })
        syncDataGlobally({
          users: get().users,
          purchases: get().purchases,
          visitors: get().visitors,
          cameras: get().cameras,
          timePackages: get().timePackages,
          cafeteriaProducts: newProducts,
          cafeteriaSales: get().cafeteriaSales,
          cafeteriaCategories: get().cafeteriaCategories,
        })
      },

      updateCafeteriaProduct: (id, updates) => {
        const newProducts = get().cafeteriaProducts.map((p) => (p.id === id ? { ...p, ...updates } : p))
        set({ cafeteriaProducts: newProducts })
        syncDataGlobally({
          users: get().users,
          purchases: get().purchases,
          visitors: get().visitors,
          cameras: get().cameras,
          timePackages: get().timePackages,
          cafeteriaProducts: newProducts,
          cafeteriaSales: get().cafeteriaSales,
          cafeteriaCategories: get().cafeteriaCategories,
        })
      },

      deleteCafeteriaProduct: (id) => {
        const newProducts = get().cafeteriaProducts.filter((p) => p.id !== id)
        set({ cafeteriaProducts: newProducts })
        syncDataGlobally({
          users: get().users,
          purchases: get().purchases,
          visitors: get().visitors,
          cameras: get().cameras,
          timePackages: get().timePackages,
          cafeteriaProducts: newProducts,
          cafeteriaSales: get().cafeteriaSales,
          cafeteriaCategories: get().cafeteriaCategories,
        })
      },

      addCafeteriaSale: (sale) => {
        const newSales = [...get().cafeteriaSales, sale]
        // Update stock
        sale.products.forEach((item) => {
          const product = get().cafeteriaProducts.find((p) => p.id === item.product.id)
          if (product) {
            get().updateCafeteriaProduct(product.id, { stock: product.stock - item.quantity })
          }
        })
        set({ cafeteriaSales: newSales })
        syncDataGlobally({
          users: get().users,
          purchases: get().purchases,
          visitors: get().visitors,
          cameras: get().cameras,
          timePackages: get().timePackages,
          cafeteriaProducts: get().cafeteriaProducts,
          cafeteriaSales: newSales,
          cafeteriaCategories: get().cafeteriaCategories,
        })
      },

      getCafeteriaSales: () => {
        return get().cafeteriaSales
      },

      addCafeteriaCategory: (category) => {
        const newCategories = [...get().cafeteriaCategories, category]
        set({ cafeteriaCategories: newCategories })
        syncDataGlobally({
          users: get().users,
          purchases: get().purchases,
          visitors: get().visitors,
          cameras: get().cameras,
          timePackages: get().timePackages,
          cafeteriaProducts: get().cafeteriaProducts,
          cafeteriaSales: get().cafeteriaSales,
          cafeteriaCategories: newCategories,
        })
      },

      updateCafeteriaCategory: (id, updates) => {
        const newCategories = get().cafeteriaCategories.map((c) => (c.id === id ? { ...c, ...updates } : c))
        set({ cafeteriaCategories: newCategories })
        syncDataGlobally({
          users: get().users,
          purchases: get().purchases,
          visitors: get().visitors,
          cameras: get().cameras,
          timePackages: get().timePackages,
          cafeteriaProducts: get().cafeteriaProducts,
          cafeteriaSales: get().cafeteriaSales,
          cafeteriaCategories: newCategories,
        })
      },

      deleteCafeteriaCategory: (id) => {
        const newCategories = get().cafeteriaCategories.filter((c) => c.id !== id)
        set({ cafeteriaCategories: newCategories })
        syncDataGlobally({
          users: get().users,
          purchases: get().purchases,
          visitors: get().visitors,
          cameras: get().cameras,
          timePackages: get().timePackages,
          cafeteriaProducts: get().cafeteriaProducts,
          cafeteriaSales: get().cafeteriaSales,
          cafeteriaCategories: newCategories,
        })
      },
    }),
    {
      name: "parke-tr3s-storage-v2",
      merge: (persistedState: any, currentState: StoreState) => {
        const globalData = loadGlobalSync()

        const mergedUsers = mergeUsers(persistedState?.users, globalData?.users)

        return {
          ...currentState,
          ...persistedState,
          users: mergedUsers,
          cameras: globalData?.cameras || persistedState?.cameras || currentState.cameras,
          timePackages: globalData?.timePackages || persistedState?.timePackages || currentState.timePackages,
          purchases: globalData?.purchases || persistedState?.purchases || currentState.purchases,
          visitors: globalData?.visitors || persistedState?.visitors || currentState.visitors,
          cafeteriaProducts: globalData?.cafeteriaProducts || persistedState?.cafeteriaProducts || [],
          cafeteriaSales: globalData?.cafeteriaSales || persistedState?.cafeteriaSales || [],
          cafeteriaCategories:
            globalData?.cafeteriaCategories || persistedState?.cafeteriaCategories || DEFAULT_CATEGORIES,
        }
      },
      partialize: (state) => ({
        users: state.users,
        cameras: state.cameras,
        timePackages: state.timePackages,
        announcementMessage: state.announcementMessage,
        voiceSettings: state.voiceSettings,
        visitors: state.visitors,
        purchases: state.purchases,
        cafeteriaProducts: state.cafeteriaProducts,
        cafeteriaSales: state.cafeteriaSales,
        cafeteriaCategories: state.cafeteriaCategories,
      }),
    },
  ),
)

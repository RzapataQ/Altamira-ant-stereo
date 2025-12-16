"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { useStore } from "@/lib/store"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import {
  ShoppingCart,
  Plus,
  Minus,
  Trash2,
  CreditCard,
  Banknote,
  Receipt,
  Package,
  ArrowLeft,
  Search,
  FileText,
  Printer,
} from "lucide-react"
import type { CafeteriaProduct } from "@/lib/types"

interface CartItem {
  product: CafeteriaProduct
  quantity: number
}

export default function CafeteriaPage() {
  const router = useRouter()
  const { currentUser, cafeteriaProducts, cafeteriaCategories, addCafeteriaSale, hasPermission } = useStore()

  const [cart, setCart] = useState<CartItem[]>([])
  const [selectedCategory, setSelectedCategory] = useState<string>("all")
  const [searchQuery, setSearchQuery] = useState("")
  const [paymentMethod, setPaymentMethod] = useState<string>("efectivo")
  const [customerName, setCustomerName] = useState("")
  const [showInvoice, setShowInvoice] = useState(false)
  const [lastSale, setLastSale] = useState<any>(null)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (mounted && !currentUser) {
      router.push("/login")
    }
  }, [currentUser, router, mounted])

  if (!mounted || !currentUser) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#9c4eb3] via-[#40c0dd] to-[#3dc9a1] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white"></div>
      </div>
    )
  }

  const filteredProducts = cafeteriaProducts.filter((product) => {
    const matchesCategory = selectedCategory === "all" || product.category === selectedCategory
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase())
    return matchesCategory && matchesSearch && product.active && product.stock > 0
  })

  const addToCart = (product: CafeteriaProduct) => {
    const existing = cart.find((item) => item.product.id === product.id)
    if (existing) {
      if (existing.quantity < product.stock) {
        setCart(cart.map((item) => (item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item)))
      }
    } else {
      setCart([...cart, { product, quantity: 1 }])
    }
  }

  const removeFromCart = (productId: string) => {
    setCart(cart.filter((item) => item.product.id !== productId))
  }

  const updateQuantity = (productId: string, delta: number) => {
    setCart(
      cart
        .map((item) => {
          if (item.product.id === productId) {
            const newQuantity = item.quantity + delta
            if (newQuantity <= 0) return item
            if (newQuantity > item.product.stock) return item
            return { ...item, quantity: newQuantity }
          }
          return item
        })
        .filter((item) => item.quantity > 0),
    )
  }

  const total = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0)

  const generateInvoiceNumber = () => {
    const date = new Date()
    const dateStr = date.toISOString().slice(0, 10).replace(/-/g, "")
    const random = Math.floor(Math.random() * 10000)
      .toString()
      .padStart(4, "0")
    return `CAF-${dateStr}-${random}`
  }

  const completeSale = () => {
    if (cart.length === 0) return

    const invoiceNumber = generateInvoiceNumber()
    const sale = {
      id: `sale-${Date.now()}`,
      products: cart.map((item) => ({
        product: item.product,
        quantity: item.quantity,
        subtotal: item.product.price * item.quantity,
      })),
      total,
      paymentMethod,
      soldBy: currentUser.username,
      customerName: customerName || "Cliente General",
      createdAt: new Date(),
      invoiceNumber,
    }

    addCafeteriaSale(sale)
    setLastSale(sale)
    setShowInvoice(true)
    setCart([])
    setCustomerName("")
  }

  const printInvoice = () => {
    window.print()
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("es-CO", {
      style: "currency",
      currency: "COP",
      minimumFractionDigits: 0,
    }).format(amount)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#9c4eb3]/10 via-[#40c0dd]/10 to-[#3dc9a1]/10">
      {/* Header */}
      <header className="bg-white shadow-md border-b-4 border-[#3dc9a1]">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button variant="ghost" onClick={() => router.back()} className="text-[#9c4eb3]">
                <ArrowLeft className="w-5 h-5 mr-2" />
                Volver
              </Button>
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 rounded-full bg-gradient-to-r from-[#fa804f] to-[#fdbf2c] flex items-center justify-center">
                  <Package className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h1 className="text-xl font-bold">
                    <span className="text-[#9c4eb3]">Cafe</span>
                    <span className="text-[#3dc9a1]">tería</span>
                  </h1>
                  <p className="text-xs text-gray-500">Parke tr3s</p>
                </div>
              </div>
            </div>
            <Badge className="bg-[#3dc9a1] text-white">
              {currentUser.username} - {currentUser.role}
            </Badge>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Products Section */}
          <div className="lg:col-span-2 space-y-4">
            {/* Search and Categories */}
            <Card className="border-t-4 border-[#40c0dd]">
              <CardContent className="p-4">
                <div className="flex flex-col sm:flex-row gap-4">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <Input
                      placeholder="Buscar producto..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>

                {/* Categories */}
                <div className="flex gap-2 mt-4 flex-wrap">
                  <Button
                    size="sm"
                    variant={selectedCategory === "all" ? "default" : "outline"}
                    onClick={() => setSelectedCategory("all")}
                    className={selectedCategory === "all" ? "bg-[#9c4eb3]" : ""}
                  >
                    Todos
                  </Button>
                  {cafeteriaCategories.map((category) => (
                    <Button
                      key={category.id}
                      size="sm"
                      variant={selectedCategory === category.id ? "default" : "outline"}
                      onClick={() => setSelectedCategory(category.id)}
                      style={{
                        backgroundColor: selectedCategory === category.id ? category.color : undefined,
                        borderColor: category.color,
                        color: selectedCategory === category.id ? "white" : category.color,
                      }}
                    >
                      <span className="mr-1">{category.icon}</span>
                      {category.name}
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Products Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {filteredProducts.length === 0 ? (
                <Card className="col-span-full p-8 text-center">
                  <Package className="w-12 h-12 mx-auto text-gray-300 mb-4" />
                  <p className="text-gray-500">No hay productos disponibles</p>
                  {currentUser.role === "super_admin" && (
                    <Button className="mt-4 bg-[#9c4eb3]" onClick={() => router.push("/admin")}>
                      Agregar Productos
                    </Button>
                  )}
                </Card>
              ) : (
                filteredProducts.map((product) => {
                  const category = cafeteriaCategories.find((c) => c.id === product.category)
                  return (
                    <Card
                      key={product.id}
                      className="cursor-pointer hover:shadow-lg transition-shadow overflow-hidden"
                      onClick={() => addToCart(product)}
                    >
                      <div className="h-2" style={{ backgroundColor: category?.color || "#9c4eb3" }} />
                      <CardContent className="p-3">
                        <div className="aspect-square bg-gray-100 rounded-lg mb-2 flex items-center justify-center text-4xl">
                          {category?.icon || "📦"}
                        </div>
                        <h3 className="font-semibold text-sm truncate">{product.name}</h3>
                        <p className="text-[#3dc9a1] font-bold">{formatCurrency(product.price)}</p>
                        <Badge variant="outline" className="text-xs mt-1">
                          Stock: {product.stock}
                        </Badge>
                      </CardContent>
                    </Card>
                  )
                })
              )}
            </div>
          </div>

          {/* Cart Section */}
          <div className="lg:col-span-1">
            <Card className="border-t-4 border-[#fa804f] sticky top-4">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-[#fa804f]">
                  <ShoppingCart className="w-5 h-5" />
                  Carrito de Compra
                </CardTitle>
              </CardHeader>
              <CardContent>
                {cart.length === 0 ? (
                  <div className="text-center py-8 text-gray-400">
                    <ShoppingCart className="w-12 h-12 mx-auto mb-2 opacity-50" />
                    <p>Carrito vacío</p>
                    <p className="text-sm">Selecciona productos para agregar</p>
                  </div>
                ) : (
                  <>
                    <ScrollArea className="h-[300px] pr-4">
                      {cart.map((item) => (
                        <div key={item.product.id} className="flex items-center gap-2 py-2 border-b">
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-sm truncate">{item.product.name}</p>
                            <p className="text-xs text-gray-500">{formatCurrency(item.product.price)}</p>
                          </div>
                          <div className="flex items-center gap-1">
                            <Button
                              size="icon"
                              variant="outline"
                              className="h-7 w-7 bg-transparent"
                              onClick={() => updateQuantity(item.product.id, -1)}
                            >
                              <Minus className="w-3 h-3" />
                            </Button>
                            <span className="w-8 text-center font-medium">{item.quantity}</span>
                            <Button
                              size="icon"
                              variant="outline"
                              className="h-7 w-7 bg-transparent"
                              onClick={() => updateQuantity(item.product.id, 1)}
                            >
                              <Plus className="w-3 h-3" />
                            </Button>
                            <Button
                              size="icon"
                              variant="ghost"
                              className="h-7 w-7 text-red-500"
                              onClick={() => removeFromCart(item.product.id)}
                            >
                              <Trash2 className="w-3 h-3" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </ScrollArea>

                    <Separator className="my-4" />

                    {/* Customer Name */}
                    <div className="mb-4">
                      <Label className="text-sm">Nombre del Cliente (Opcional)</Label>
                      <Input
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="Cliente General"
                        className="mt-1"
                      />
                    </div>

                    {/* Payment Method */}
                    <div className="mb-4">
                      <Label className="text-sm">Método de Pago</Label>
                      <div className="grid grid-cols-2 gap-2 mt-1">
                        <Button
                          variant={paymentMethod === "efectivo" ? "default" : "outline"}
                          className={paymentMethod === "efectivo" ? "bg-[#3dc9a1]" : ""}
                          onClick={() => setPaymentMethod("efectivo")}
                        >
                          <Banknote className="w-4 h-4 mr-2" />
                          Efectivo
                        </Button>
                        <Button
                          variant={paymentMethod === "tarjeta" ? "default" : "outline"}
                          className={paymentMethod === "tarjeta" ? "bg-[#40c0dd]" : ""}
                          onClick={() => setPaymentMethod("tarjeta")}
                        >
                          <CreditCard className="w-4 h-4 mr-2" />
                          Tarjeta
                        </Button>
                      </div>
                    </div>

                    {/* Total */}
                    <div className="bg-gradient-to-r from-[#9c4eb3] to-[#40c0dd] text-white rounded-lg p-4 mb-4">
                      <div className="flex justify-between items-center">
                        <span className="text-lg">Total:</span>
                        <span className="text-2xl font-bold">{formatCurrency(total)}</span>
                      </div>
                      <p className="text-sm opacity-75">{cart.reduce((sum, i) => sum + i.quantity, 0)} productos</p>
                    </div>

                    {/* Complete Sale Button */}
                    <Button className="w-full bg-[#3dc9a1] hover:bg-[#3dc9a1]/90 text-lg py-6" onClick={completeSale}>
                      <Receipt className="w-5 h-5 mr-2" />
                      Completar Venta
                    </Button>
                  </>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>

      {/* Invoice Dialog */}
      <Dialog open={showInvoice} onOpenChange={setShowInvoice}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-[#3dc9a1]">
              <FileText className="w-5 h-5" />
              Factura Electrónica
            </DialogTitle>
          </DialogHeader>

          {lastSale && (
            <div className="space-y-4 print:text-black" id="invoice-print">
              {/* Invoice Header */}
              <div className="text-center border-b pb-4">
                <h2 className="text-xl font-bold">
                  <span className="text-[#9c4eb3]">Parke</span>
                  <span className="text-[#3dc9a1]"> tr3s</span>
                </h2>
                <p className="text-sm text-gray-500">Cafetería</p>
                <p className="text-xs text-gray-400">NIT: 900.XXX.XXX-X</p>
              </div>

              {/* Invoice Details */}
              <div className="text-sm space-y-1">
                <p>
                  <strong>Factura:</strong> {lastSale.invoiceNumber}
                </p>
                <p>
                  <strong>Fecha:</strong> {new Date(lastSale.createdAt).toLocaleString("es-CO")}
                </p>
                <p>
                  <strong>Cliente:</strong> {lastSale.customerName}
                </p>
                <p>
                  <strong>Atendido por:</strong> {lastSale.soldBy}
                </p>
                <p>
                  <strong>Método de Pago:</strong> {lastSale.paymentMethod}
                </p>
              </div>

              <Separator />

              {/* Products */}
              <div className="space-y-2">
                <div className="grid grid-cols-12 text-xs font-semibold text-gray-500">
                  <div className="col-span-6">Producto</div>
                  <div className="col-span-2 text-center">Cant.</div>
                  <div className="col-span-4 text-right">Subtotal</div>
                </div>
                {lastSale.products.map((item: any, index: number) => (
                  <div key={index} className="grid grid-cols-12 text-sm">
                    <div className="col-span-6 truncate">{item.product.name}</div>
                    <div className="col-span-2 text-center">{item.quantity}</div>
                    <div className="col-span-4 text-right">{formatCurrency(item.subtotal)}</div>
                  </div>
                ))}
              </div>

              <Separator />

              {/* Total */}
              <div className="flex justify-between items-center text-lg font-bold">
                <span>TOTAL:</span>
                <span className="text-[#3dc9a1]">{formatCurrency(lastSale.total)}</span>
              </div>

              {/* Footer */}
              <div className="text-center text-xs text-gray-400 pt-4 border-t">
                <p>Gracias por su compra</p>
                <p>Parke tr3s - Diversión para toda la familia</p>
              </div>

              {/* Actions */}
              <div className="flex gap-2 pt-4 print:hidden">
                <Button className="flex-1 bg-[#40c0dd]" onClick={printInvoice}>
                  <Printer className="w-4 h-4 mr-2" />
                  Imprimir
                </Button>
                <Button className="flex-1 bg-[#3dc9a1]" onClick={() => setShowInvoice(false)}>
                  Nueva Venta
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

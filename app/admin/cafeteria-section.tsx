"use client"

import { useState } from "react"
import { useStore } from "@/lib/store"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Package, Plus, Edit, Trash2, DollarSign, TrendingUp } from "lucide-react"
import type { CafeteriaProduct, CafeteriaCategory } from "@/lib/types"

export function CafeteriaSection() {
  const {
    currentUser,
    cafeteriaProducts,
    cafeteriaCategories,
    cafeteriaSales,
    addCafeteriaProduct,
    updateCafeteriaProduct,
    deleteCafeteriaProduct,
    addCafeteriaCategory,
    updateCafeteriaCategory,
    deleteCafeteriaCategory,
  } = useStore()

  const [isProductDialogOpen, setIsProductDialogOpen] = useState(false)
  const [isCategoryDialogOpen, setIsCategoryDialogOpen] = useState(false)
  const [editingProduct, setEditingProduct] = useState<CafeteriaProduct | null>(null)
  const [editingCategory, setEditingCategory] = useState<CafeteriaCategory | null>(null)
  const [successMessage, setSuccessMessage] = useState("")

  const [productForm, setProductForm] = useState({
    name: "",
    description: "",
    price: "",
    category: "",
    stock: "",
  })

  const [categoryForm, setCategoryForm] = useState({
    name: "",
    icon: "📦",
    color: "#9c4eb3",
  })

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("es-CO", {
      style: "currency",
      currency: "COP",
      minimumFractionDigits: 0,
    }).format(price)
  }

  const handleOpenProductDialog = (product?: CafeteriaProduct) => {
    if (product) {
      setEditingProduct(product)
      setProductForm({
        name: product.name,
        description: product.description,
        price: product.price.toString(),
        category: product.category,
        stock: product.stock.toString(),
      })
    } else {
      setEditingProduct(null)
      setProductForm({
        name: "",
        description: "",
        price: "",
        category: cafeteriaCategories[0]?.id || "",
        stock: "10",
      })
    }
    setIsProductDialogOpen(true)
  }

  const handleSaveProduct = () => {
    if (!productForm.name || !productForm.price || !productForm.category) return

    if (editingProduct) {
      updateCafeteriaProduct(editingProduct.id, {
        name: productForm.name,
        description: productForm.description,
        price: Number(productForm.price),
        category: productForm.category,
        stock: Number(productForm.stock),
      })
      setSuccessMessage("Producto actualizado exitosamente")
    } else {
      const newProduct: CafeteriaProduct = {
        id: `prod-${Date.now()}`,
        name: productForm.name,
        description: productForm.description,
        price: Number(productForm.price),
        category: productForm.category,
        stock: Number(productForm.stock),
        active: true,
        createdAt: new Date(),
      }
      addCafeteriaProduct(newProduct)
      setSuccessMessage("Producto agregado exitosamente")
    }

    setIsProductDialogOpen(false)
    setTimeout(() => setSuccessMessage(""), 3000)
  }

  const handleDeleteProduct = (id: string) => {
    if (confirm("¿Estás seguro de eliminar este producto?")) {
      deleteCafeteriaProduct(id)
      setSuccessMessage("Producto eliminado")
      setTimeout(() => setSuccessMessage(""), 3000)
    }
  }

  const handleOpenCategoryDialog = (category?: CafeteriaCategory) => {
    if (category) {
      setEditingCategory(category)
      setCategoryForm({
        name: category.name,
        icon: category.icon,
        color: category.color,
      })
    } else {
      setEditingCategory(null)
      setCategoryForm({
        name: "",
        icon: "📦",
        color: "#9c4eb3",
      })
    }
    setIsCategoryDialogOpen(true)
  }

  const handleSaveCategory = () => {
    if (!categoryForm.name) return

    if (editingCategory) {
      updateCafeteriaCategory(editingCategory.id, {
        name: categoryForm.name,
        icon: categoryForm.icon,
        color: categoryForm.color,
      })
    } else {
      const newCategory: CafeteriaCategory = {
        id: `cat-${Date.now()}`,
        name: categoryForm.name,
        icon: categoryForm.icon,
        color: categoryForm.color,
      }
      addCafeteriaCategory(newCategory)
    }

    setIsCategoryDialogOpen(false)
  }

  // Calculate stats
  const totalSales = cafeteriaSales.reduce((sum, sale) => sum + sale.total, 0)
  const totalProductsSold = cafeteriaSales.reduce(
    (sum, sale) => sum + sale.products.reduce((pSum, p) => pSum + p.quantity, 0),
    0,
  )

  // Only super_admin can manage cafeteria products
  if (currentUser?.role !== "super_admin") {
    return null
  }

  return (
    <Card className="mb-6 border-t-4 border-[#fa804f]">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2 text-[#fa804f]">
              <Package className="h-5 w-5" />
              Gestión de Cafetería
            </CardTitle>
            <CardDescription>Administra los productos y categorías de la cafetería (Solo Super Admin)</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {successMessage && (
          <Alert className="bg-green-50 border-green-200">
            <AlertDescription className="text-green-800">{successMessage}</AlertDescription>
          </Alert>
        )}

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="bg-gradient-to-br from-[#9c4eb3]/10 to-[#9c4eb3]/5">
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <Package className="h-5 w-5 text-[#9c4eb3]" />
                <div>
                  <p className="text-2xl font-bold">{cafeteriaProducts.length}</p>
                  <p className="text-xs text-muted-foreground">Productos</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-[#40c0dd]/10 to-[#40c0dd]/5">
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-[#40c0dd]" />
                <div>
                  <p className="text-2xl font-bold">{cafeteriaSales.length}</p>
                  <p className="text-xs text-muted-foreground">Ventas</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-[#3dc9a1]/10 to-[#3dc9a1]/5">
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <DollarSign className="h-5 w-5 text-[#3dc9a1]" />
                <div>
                  <p className="text-2xl font-bold">{formatPrice(totalSales)}</p>
                  <p className="text-xs text-muted-foreground">Ingresos</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-[#fa804f]/10 to-[#fa804f]/5">
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <Package className="h-5 w-5 text-[#fa804f]" />
                <div>
                  <p className="text-2xl font-bold">{totalProductsSold}</p>
                  <p className="text-xs text-muted-foreground">Unidades Vendidas</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Categories */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold">Categorías</h3>
            <Dialog open={isCategoryDialogOpen} onOpenChange={setIsCategoryDialogOpen}>
              <DialogTrigger asChild>
                <Button size="sm" variant="outline" onClick={() => handleOpenCategoryDialog()}>
                  <Plus className="h-4 w-4 mr-1" />
                  Nueva Categoría
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>{editingCategory ? "Editar Categoría" : "Nueva Categoría"}</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label>Nombre</Label>
                    <Input
                      value={categoryForm.name}
                      onChange={(e) => setCategoryForm({ ...categoryForm, name: e.target.value })}
                      placeholder="Ej: Bebidas"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Icono (Emoji)</Label>
                      <Input
                        value={categoryForm.icon}
                        onChange={(e) => setCategoryForm({ ...categoryForm, icon: e.target.value })}
                        placeholder="🥤"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Color</Label>
                      <Input
                        type="color"
                        value={categoryForm.color}
                        onChange={(e) => setCategoryForm({ ...categoryForm, color: e.target.value })}
                      />
                    </div>
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setIsCategoryDialogOpen(false)}>
                    Cancelar
                  </Button>
                  <Button onClick={handleSaveCategory} className="bg-[#9c4eb3]">
                    Guardar
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
          <div className="flex gap-2 flex-wrap">
            {cafeteriaCategories.map((category) => (
              <Badge
                key={category.id}
                className="px-3 py-1 cursor-pointer"
                style={{ backgroundColor: category.color }}
                onClick={() => handleOpenCategoryDialog(category)}
              >
                {category.icon} {category.name}
              </Badge>
            ))}
          </div>
        </div>

        {/* Products */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold">Productos</h3>
            <Dialog open={isProductDialogOpen} onOpenChange={setIsProductDialogOpen}>
              <DialogTrigger asChild>
                <Button size="sm" className="bg-[#3dc9a1]" onClick={() => handleOpenProductDialog()}>
                  <Plus className="h-4 w-4 mr-1" />
                  Nuevo Producto
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>{editingProduct ? "Editar Producto" : "Nuevo Producto"}</DialogTitle>
                  <DialogDescription>
                    {editingProduct ? "Modifica los detalles del producto" : "Agrega un nuevo producto a la cafetería"}
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label>Nombre del Producto</Label>
                    <Input
                      value={productForm.name}
                      onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                      placeholder="Ej: Coca-Cola 500ml"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Descripción</Label>
                    <Textarea
                      value={productForm.description}
                      onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                      placeholder="Descripción del producto"
                      rows={2}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Precio (COP)</Label>
                      <Input
                        type="number"
                        value={productForm.price}
                        onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
                        placeholder="3500"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Stock</Label>
                      <Input
                        type="number"
                        value={productForm.stock}
                        onChange={(e) => setProductForm({ ...productForm, stock: e.target.value })}
                        placeholder="10"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Categoría</Label>
                    <Select
                      value={productForm.category}
                      onValueChange={(value) => setProductForm({ ...productForm, category: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Selecciona una categoría" />
                      </SelectTrigger>
                      <SelectContent>
                        {cafeteriaCategories.map((cat) => (
                          <SelectItem key={cat.id} value={cat.id}>
                            {cat.icon} {cat.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setIsProductDialogOpen(false)}>
                    Cancelar
                  </Button>
                  <Button onClick={handleSaveProduct} className="bg-[#3dc9a1]">
                    Guardar Producto
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>

          {cafeteriaProducts.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground border-2 border-dashed rounded-lg">
              <Package className="h-12 w-12 mx-auto mb-2 opacity-50" />
              <p>No hay productos registrados</p>
              <p className="text-sm">Agrega productos para comenzar a vender</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {cafeteriaProducts.map((product) => {
                const category = cafeteriaCategories.find((c) => c.id === product.category)
                return (
                  <Card key={product.id} className="overflow-hidden">
                    <div className="h-1" style={{ backgroundColor: category?.color || "#9c4eb3" }} />
                    <CardContent className="p-4">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <h4 className="font-semibold">{product.name}</h4>
                          <p className="text-xs text-muted-foreground">{product.description}</p>
                        </div>
                        <Badge variant={product.active ? "default" : "secondary"}>
                          {product.active ? "Activo" : "Inactivo"}
                        </Badge>
                      </div>
                      <div className="flex justify-between items-center mt-3">
                        <div>
                          <p className="text-lg font-bold text-[#3dc9a1]">{formatPrice(product.price)}</p>
                          <p className="text-xs text-muted-foreground">Stock: {product.stock}</p>
                        </div>
                        <div className="flex gap-1">
                          <Button size="sm" variant="ghost" onClick={() => handleOpenProductDialog(product)}>
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="text-red-500"
                            onClick={() => handleDeleteProduct(product.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                          <Switch
                            checked={product.active}
                            onCheckedChange={(checked) => updateCafeteriaProduct(product.id, { active: checked })}
                          />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

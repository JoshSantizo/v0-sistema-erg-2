"use client"

import { useState, useEffect, useMemo } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select"
import { getUserSession } from "@/lib/auth"
import { Plus, Trash2, ChevronDown, ChevronRight, Search } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Checkbox } from "@/components/ui/checkbox"
import { FilterSidebar } from "@/components/filter-sidebar"

interface Seguimiento {
  id: number
  nombre: string
  telefono: string
  direccion: string
  referencia: string
  invitadoPor: string
  iglesia: string
  asisteIglesia: boolean
  tipo: "Amigo" | "Miembro"
  decision: "Ninguna" | "Convertido" | "Reconciliado"
  fecha: string
  liderSubred: string
  lider: string
  notas: Array<{
    id: number
    fecha: string
    autor: string
    contenido: string
  }>
}

const MESES = [
  { value: "01", label: "Enero" },
  { value: "02", label: "Febrero" },
  { value: "03", label: "Marzo" },
  { value: "04", label: "Abril" },
  { value: "05", label: "Mayo" },
  { value: "06", label: "Junio" },
  { value: "07", label: "Julio" },
  { value: "08", label: "Agosto" },
  { value: "09", label: "Septiembre" },
  { value: "10", label: "Octubre" },
  { value: "11", label: "Noviembre" },
  { value: "12", label: "Diciembre" },
]

const CARD_COLORS = [
  "bg-green-100 dark:bg-green-900/30 border-green-300 dark:border-green-700",
  "bg-blue-100 dark:bg-blue-900/30 border-blue-300 dark:border-blue-700",
  "bg-red-100 dark:bg-red-900/30 border-red-300 dark:border-red-700",
]

export default function SeguimientosPage() {
  const [seguimientos, setSeguimientos] = useState<Seguimiento[]>([
    {
      id: 1,
      nombre: "Pedro Ramírez",
      telefono: "5555-1234",
      direccion: "Zona 10, Ciudad",
      referencia: "Cerca del parque central",
      invitadoPor: "María López",
      iglesia: "Rey Eterno",
      asisteIglesia: true,
      tipo: "Amigo",
      decision: "Convertido",
      fecha: "2024-01-15",
      liderSubred: "sublider1",
      lider: "lider1",
      notas: [
        {
          id: 1,
          fecha: "2024-01-20",
          autor: "Daniela Juárez",
          contenido: "Primera llamada realizada, se sintiío muy feliz en el servicio",
        },
        {
          id: 2,
          fecha: "2024-01-22",
          autor: "Briana de León",
          contenido: "Asistió al servicio, mostró interés en asistir a una casa de paz, ya se programó la visita",
        },
      ],
    },
    {
      id: 2,
      nombre: "Laura Torres",
      telefono: "5555-5678",
      direccion: "Zona 15, Ciudad",
      referencia: "Edificio azul",
      invitadoPor: "Carlos Méndez",
      iglesia: "",
      asisteIglesia: false,
      tipo: "Amigo",
      decision: "Ninguna",
      fecha: "2024-02-14",
      liderSubred: "sublider1",
      lider: "lider2",
      notas: [
        {
          id: 1,
          fecha: "2024-02-18",
          autor: "Josué Santizo",
          contenido: "Se realizó la visita y acepto a Jesus. Se recogerá para llevarlo al servicio esta semana",
        },
      ],
    },
    {
      id: 3,
      nombre: "Juan Pérez",
      telefono: "5555-9999",
      direccion: "Zona 11, Ciudad",
      referencia: "Casa roja",
      invitadoPor: "Ana García",
      iglesia: "",
      asisteIglesia: false,
      tipo: "Miembro",
      decision: "Reconciliado",
      fecha: "2024-03-20",
      liderSubred: "sublider1",
      lider: "lider3",
      notas: [],
    },
    {
      id: 4,
      nombre: "María Fernández",
      telefono: "5555-4444",
      direccion: "Zona 7, Ciudad",
      referencia: "Frente al mercado",
      invitadoPor: "Pedro López",
      iglesia: "",
      asisteIglesia: false,
      tipo: "Amigo",
      decision: "Convertido",
      fecha: "2024-03-25",
      liderSubred: "sublider1",
      lider: "lider1",
      notas: [],
    },
    {
      id: 5,
      nombre: "Carlos Mendoza",
      telefono: "5555-7777",
      direccion: "Zona 18, Ciudad",
      referencia: "Casa esquinera",
      invitadoPor: "Luis Ramírez",
      iglesia: "",
      asisteIglesia: false,
      tipo: "Amigo",
      decision: "Ninguna",
      fecha: "2024-01-28",
      liderSubred: "sublider1",
      lider: "lider2",
      notas: [],
    },
  ])

  const [selectedSeguimiento, setSelectedSeguimiento] = useState<Seguimiento | null>(null)
  const [showDetails, setShowDetails] = useState(false)
  const [showNotas, setShowNotas] = useState(false)
  const [newNota, setNewNota] = useState("")
  const [userRole, setUserRole] = useState<string | null>(null)
  const [filterLider, setFilterLider] = useState<string>("all")
  const [filterLiderSubred, setFilterLiderSubred] = useState<string>("all")
  const [filterDecision, setFilterDecision] = useState<string>("all")
  const [filterMes, setFilterMes] = useState<string>("all")
  const [filterAnio, setFilterAnio] = useState<string>("all")
  const [searchQuery, setSearchQuery] = useState("")
  const [collapsedMonths, setCollapsedMonths] = useState<Set<string>>(new Set())

  // New seguimiento form states
  const [newSeguimientoForm, setNewSeguimientoForm] = useState({
    nombre: "",
    telefono: "",
    direccion: "",
    referencia: "",
    invitadoPor: "",
    asisteIglesia: false,
    iglesia: "",
    tipo: "Amigo" as "Amigo" | "Miembro",
    decision: "Ninguna" as "Ninguna" | "Convertido" | "Reconciliado",
    liderSubred: "",
    lider: "",
  })

  useEffect(() => {
    const user = getUserSession()
    if (user) {
      setUserRole(user.role)
    }
  }, [])

  const lideres = [
    { value: "lider1", label: "Daniela Juarez" },
    { value: "lider2", label: "Alejandro Miranda" },
    { value: "lider3", label: "Samuel López" },
  ]

  const lideresSubred = [{ value: "sublider1", label: "Josué Santizo" }]

  const getLideresForSubred = (subred: string) => {
    if (subred === "sublider1") {
      return [
        { value: "lider1", label: "Daniela Juarez" },
        { value: "lider2", label: "Alejandro Miranda" },
        { value: "lider3", label: "Samuel López" },
      ]
    }
    return []
  }

  // Get years: current year and 4 previous years
  const availableYears = useMemo(() => {
    const currentYear = new Date().getFullYear()
    return Array.from({ length: 5 }, (_, i) => String(currentYear - i))
  }, [])

  const clearAllFilters = () => {
    setFilterLider("all")
    setFilterLiderSubred("all")
    setFilterDecision("all")
    setFilterMes("all")
    setFilterAnio("all")
    setSearchQuery("")
  }

  const activeFilterCount = [
    filterDecision !== "all",
    filterMes !== "all",
    filterAnio !== "all",
    filterLider !== "all",
    filterLiderSubred !== "all",
    searchQuery !== "",
  ].filter(Boolean).length

  // Filter seguimientos
  let filteredSeguimientos = seguimientos

  // Apply search filter
  if (searchQuery.trim()) {
    const query = searchQuery.toLowerCase()
    filteredSeguimientos = filteredSeguimientos.filter((s) =>
      s.nombre.toLowerCase().includes(query)
    )
  }

  // Apply decision filter for all roles
  if (filterDecision !== "all") {
    filteredSeguimientos = filteredSeguimientos.filter((s) => s.decision === filterDecision)
  }

  // Apply month filter for all roles
  if (filterMes !== "all") {
    filteredSeguimientos = filteredSeguimientos.filter((s) => {
      const mes = s.fecha.split("-")[1]
      return mes === filterMes
    })
  }

  // Apply year filter for all roles
  if (filterAnio !== "all") {
    filteredSeguimientos = filteredSeguimientos.filter((s) => {
      const anio = s.fecha.split("-")[0]
      return anio === filterAnio
    })
  }

  // Apply role-specific filters
  if (userRole === "Administración") {
    if (filterLiderSubred !== "all") {
      filteredSeguimientos = filteredSeguimientos.filter((s) => s.liderSubred === filterLiderSubred)
    }
    if (filterLider !== "all") {
      filteredSeguimientos = filteredSeguimientos.filter((s) => s.lider === filterLider)
    }
  } else if (userRole === "Lider de Subred") {
    if (filterLider !== "all") {
      filteredSeguimientos = filteredSeguimientos.filter((s) => s.lider === filterLider)
    }
  }

  // Sort by date (most recent first) and group by month/year
  const sortedAndGrouped = useMemo(() => {
    const sorted = [...filteredSeguimientos].sort((a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime())

    const groups: { [key: string]: Seguimiento[] } = {}
    for (const seg of sorted) {
      const [year, month] = seg.fecha.split("-")
      const monthName = MESES.find((m) => m.value === month)?.label || month
      const key = `${monthName} ${year}`
      if (!groups[key]) {
        groups[key] = []
      }
      groups[key].push(seg)
    }

    return groups
  }, [filteredSeguimientos])

  const toggleMonthCollapse = (monthKey: string) => {
    setCollapsedMonths((prev) => {
      const newSet = new Set(prev)
      if (newSet.has(monthKey)) {
        newSet.delete(monthKey)
      } else {
        newSet.add(monthKey)
      }
      return newSet
    })
  }

  const getCardColor = (index: number) => {
    return CARD_COLORS[index % CARD_COLORS.length]
  }

  const handleAddNota = () => {
    if (!selectedSeguimiento || !newNota.trim()) return

    const updatedSeguimiento = {
      ...selectedSeguimiento,
      notas: [
        ...selectedSeguimiento.notas,
        {
          id: selectedSeguimiento.notas.length + 1,
          fecha: new Date().toISOString().split("T")[0],
          autor: "Usuario Actual",
          contenido: newNota,
        },
      ],
    }

    setSeguimientos(seguimientos.map((s) => (s.id === selectedSeguimiento.id ? updatedSeguimiento : s)))
    setSelectedSeguimiento(updatedSeguimiento)
    setNewNota("")
  }

  const handleSubmitNewSeguimiento = () => {
    const nuevoSeguimiento: Seguimiento = {
      id: Math.max(...seguimientos.map((s) => s.id), 0) + 1,
      nombre: newSeguimientoForm.nombre,
      telefono: newSeguimientoForm.telefono,
      direccion: newSeguimientoForm.direccion,
      referencia: newSeguimientoForm.referencia,
      invitadoPor: newSeguimientoForm.invitadoPor,
      iglesia: newSeguimientoForm.iglesia,
      asisteIglesia: newSeguimientoForm.asisteIglesia,
      tipo: newSeguimientoForm.tipo,
      decision: newSeguimientoForm.decision,
      fecha: new Date().toISOString().split("T")[0],
      liderSubred: newSeguimientoForm.liderSubred,
      lider: newSeguimientoForm.lider,
      notas: [],
    }

    // Add to beginning of array to show most recent first
    setSeguimientos([nuevoSeguimiento, ...seguimientos])
    setShowNewSeguimiento(false)

    // Reset form
    setNewSeguimientoForm({
      nombre: "",
      telefono: "",
      direccion: "",
      referencia: "",
      invitadoPor: "",
      asisteIglesia: false,
      iglesia: "",
      tipo: "Amigo",
      decision: "Ninguna",
      liderSubred: "",
      lider: "",
    })
  }

  return (
    <div className="p-4 md:p-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold text-foreground text-balance">Seguimientos</h1>
          <p className="text-muted-foreground mt-2">Reporta el seguimiento de las visitas y el fruto</p>
        </div>
        <div className="flex gap-2">
          <FilterSidebar onClearFilters={clearAllFilters} filterCount={activeFilterCount}>
            {/* Decisión filter - for all roles */}
            <div className="space-y-2">
              <Label>Decisión</Label>
              <Select value={filterDecision} onValueChange={setFilterDecision}>
                <SelectTrigger>
                  <SelectValue placeholder="Todas" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todas</SelectItem>
                  <SelectItem value="Ninguna">Ninguna</SelectItem>
                  <SelectItem value="Convertido">Convertido</SelectItem>
                  <SelectItem value="Reconciliado">Reconciliado</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Mes filter - for all roles */}
            <div className="space-y-2">
              <Label>Mes</Label>
              <Select value={filterMes} onValueChange={setFilterMes}>
                <SelectTrigger>
                  <SelectValue placeholder="Todos" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos</SelectItem>
                  {MESES.map((mes) => (
                    <SelectItem key={mes.value} value={mes.value}>
                      {mes.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Año filter - for all roles */}
            <div className="space-y-2">
              <Label>Año</Label>
              <Select value={filterAnio} onValueChange={setFilterAnio}>
                <SelectTrigger>
                  <SelectValue placeholder="Todos" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos</SelectItem>
                  {availableYears.map((year) => (
                    <SelectItem key={year} value={year}>
                      {year}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Líder de Subred filter - for Administración only */}
            {userRole === "Administración" && (
              <div className="space-y-2">
                <Label>Líder de Subred</Label>
                <Select value={filterLiderSubred} onValueChange={setFilterLiderSubred}>
                  <SelectTrigger>
                    <SelectValue placeholder="Todos" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todos</SelectItem>
                    {lideresSubred.map((ls) => (
                      <SelectItem key={ls.value} value={ls.value}>
                        {ls.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {/* Líder filter - for Administración and Lider de Subred */}
            {(userRole === "Administración" || userRole === "Lider de Subred") && (
              <div className="space-y-2">
                <Label>Líder</Label>
                <Select value={filterLider} onValueChange={setFilterLider}>
                  <SelectTrigger>
                    <SelectValue placeholder="Todos" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todos</SelectItem>
                    {lideres.map((lider) => (
                      <SelectItem key={lider.value} value={lider.value}>
                        {lider.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
          </FilterSidebar>

          {userRole === "Administración" && (
            <Dialog open={showNewSeguimiento} onOpenChange={setShowNewSeguimiento}>
              <DialogTrigger asChild>
                <Button className="bg-accent text-accent-foreground hover:bg-accent/90 w-full md:w-auto">
                  <Plus className="h-4 w-4 mr-2" />
                  Nuevo Seguimiento
                </Button>
              </DialogTrigger>
              <DialogContent className="bg-card border-border max-w-2xl max-h-[80vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle className="text-foreground">Nuevo Seguimiento</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="nombre">Nombre</Label>
                      <Input
                        id="nombre"
                        value={newSeguimientoForm.nombre}
                        onChange={(e) => setNewSeguimientoForm({ ...newSeguimientoForm, nombre: e.target.value })}
                        className="bg-secondary border-border"
                      />
                    </div>
                    <div>
                      <Label htmlFor="telefono">Teléfono</Label>
                      <Input
                        id="telefono"
                        value={newSeguimientoForm.telefono}
                        onChange={(e) => setNewSeguimientoForm({ ...newSeguimientoForm, telefono: e.target.value })}
                        className="bg-secondary border-border"
                      />
                    </div>
                    <div className="md:col-span-2">
                      <Label htmlFor="direccion">Dirección</Label>
                      <Input
                        id="direccion"
                        value={newSeguimientoForm.direccion}
                        onChange={(e) => setNewSeguimientoForm({ ...newSeguimientoForm, direccion: e.target.value })}
                        className="bg-secondary border-border"
                      />
                    </div>
                    <div className="md:col-span-2">
                      <Label htmlFor="referencia">Referencia</Label>
                      <Input
                        id="referencia"
                        value={newSeguimientoForm.referencia}
                        onChange={(e) => setNewSeguimientoForm({ ...newSeguimientoForm, referencia: e.target.value })}
                        className="bg-secondary border-border"
                      />
                    </div>
                    <div>
                      <Label htmlFor="invitadoPor">Invitado por</Label>
                      <Input
                        id="invitadoPor"
                        value={newSeguimientoForm.invitadoPor}
                        onChange={(e) => setNewSeguimientoForm({ ...newSeguimientoForm, invitadoPor: e.target.value })}
                        className="bg-secondary border-border"
                      />
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="asisteIglesia"
                        checked={newSeguimientoForm.asisteIglesia}
                        onCheckedChange={(checked) =>
                          setNewSeguimientoForm({ ...newSeguimientoForm, asisteIglesia: checked as boolean })
                        }
                      />
                      <Label htmlFor="asisteIglesia">Asiste a una iglesia</Label>
                    </div>
                    {newSeguimientoForm.asisteIglesia && (
                      <div className="md:col-span-2">
                        <Label htmlFor="iglesia">Nombre de la iglesia</Label>
                        <Input
                          id="iglesia"
                          value={newSeguimientoForm.iglesia}
                          onChange={(e) => setNewSeguimientoForm({ ...newSeguimientoForm, iglesia: e.target.value })}
                          className="bg-secondary border-border"
                        />
                      </div>
                    )}
                    <div>
                      <Label>Tipo</Label>
                      <Select
                        value={newSeguimientoForm.tipo}
                        onValueChange={(value: "Amigo" | "Miembro") =>
                          setNewSeguimientoForm({ ...newSeguimientoForm, tipo: value })
                        }
                      >
                        <SelectTrigger className="bg-secondary border-border">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Amigo">Amigo</SelectItem>
                          <SelectItem value="Miembro">Miembro</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label>Decisión</Label>
                      <Select
                        value={newSeguimientoForm.decision}
                        onValueChange={(value: "Ninguna" | "Convertido" | "Reconciliado") =>
                          setNewSeguimientoForm({ ...newSeguimientoForm, decision: value })
                        }
                      >
                        <SelectTrigger className="bg-secondary border-border">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Ninguna">Ninguna</SelectItem>
                          <SelectItem value="Convertido">Convertido</SelectItem>
                          <SelectItem value="Reconciliado">Reconciliado</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label>Líder de Subred</Label>
                      <Select
                        value={newSeguimientoForm.liderSubred}
                        onValueChange={(value) => {
                          setNewSeguimientoForm({ ...newSeguimientoForm, liderSubred: value, lider: "" })
                        }}
                      >
                        <SelectTrigger className="bg-secondary border-border">
                          <SelectValue placeholder="Selecciona..." />
                        </SelectTrigger>
                        <SelectContent>
                          {lideresSubred.map((ls) => (
                            <SelectItem key={ls.value} value={ls.value}>
                              {ls.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label>Líder</Label>
                      <Select
                        value={newSeguimientoForm.lider}
                        onValueChange={(value) => setNewSeguimientoForm({ ...newSeguimientoForm, lider: value })}
                        disabled={!newSeguimientoForm.liderSubred}
                      >
                        <SelectTrigger className="bg-secondary border-border">
                          <SelectValue placeholder="Selecciona..." />
                        </SelectTrigger>
                        <SelectContent>
                          {getLideresForSubred(newSeguimientoForm.liderSubred).map((lider) => (
                            <SelectItem key={lider.value} value={lider.value}>
                              {lider.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <Button
                    onClick={handleSubmitNewSeguimiento}
                    className="w-full bg-accent text-accent-foreground hover:bg-accent/90"
                  >
                    Crear Seguimiento
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          )}
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
        <Input
          placeholder="Buscar por nombre..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10 bg-background border-border"
        />
      </div>

      <Card className="border-border">
        <CardHeader>
          <CardTitle className="text-foreground">Lista de Seguimientos</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="mb-4">
            <p className="text-sm text-muted-foreground">
              {filteredSeguimientos.length} {filteredSeguimientos.length === 1 ? "seguimiento" : "seguimientos"}
            </p>
          </div>
          <div className="space-y-4">
            {Object.entries(sortedAndGrouped).map(([monthKey, monthSeguimientos]) => (
              <div key={monthKey} className="space-y-2">
                {/* Month Header - Collapsible */}
                <button
                  onClick={() => toggleMonthCollapse(monthKey)}
                  className="w-full flex items-center gap-2 p-3 bg-secondary rounded-lg hover:bg-secondary/80 transition-colors"
                >
                  {collapsedMonths.has(monthKey) ? (
                    <ChevronRight className="h-5 w-5 text-foreground" />
                  ) : (
                    <ChevronDown className="h-5 w-5 text-foreground" />
                  )}
                  <span className="font-semibold text-foreground">{monthKey}</span>
                  <span className="text-sm text-muted-foreground ml-auto">
                    ({monthSeguimientos.length} {monthSeguimientos.length === 1 ? "seguimiento" : "seguimientos"})
                  </span>
                </button>

                {/* Month Content */}
                {!collapsedMonths.has(monthKey) && (
                  <div className="space-y-3 pl-2">
                    {monthSeguimientos.map((seguimiento, index) => (
                      <div
                        key={seguimiento.id}
                        className={`flex flex-col md:flex-row md:items-center justify-between p-4 border rounded-lg gap-3 ${getCardColor(index)}`}
                      >
                        <div className="flex-1">
                          <h3 className="font-semibold text-foreground">{seguimiento.nombre}</h3>
                          <div className="flex flex-wrap gap-2 mt-1">
                            <span className="text-sm text-muted-foreground">{seguimiento.fecha}</span>
                            <span
                              className={`text-xs px-2 py-0.5 rounded-full ${
                                seguimiento.decision === "Convertido"
                                  ? "bg-green-200 text-green-800 dark:bg-green-800 dark:text-green-200"
                                  : seguimiento.decision === "Reconciliado"
                                    ? "bg-blue-200 text-blue-800 dark:bg-blue-800 dark:text-blue-200"
                                    : "bg-gray-200 text-gray-800 dark:bg-gray-700 dark:text-gray-200"
                              }`}
                            >
                              {seguimiento.decision}
                            </span>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          {userRole === "Administración" && (
                            <Button
                              variant="outline"
                              size="sm"
                              className="text-red-600 hover:bg-red-50 dark:hover:bg-red-950 bg-transparent"
                              onClick={() => {
                                setSeguimientos(seguimientos.filter((s) => s.id !== seguimiento.id))
                              }}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          )}
                          <Dialog
                            open={showDetails && selectedSeguimiento?.id === seguimiento.id}
                            onOpenChange={setShowDetails}
                          >
                            <DialogTrigger asChild>
                              <Button
                                variant="outline"
                                size="sm"
                                className="flex-1 md:flex-initial bg-transparent"
                                onClick={() => setSelectedSeguimiento(seguimiento)}
                              >
                                Ver Detalles
                              </Button>
                            </DialogTrigger>
                            <DialogContent className="bg-card border-border max-w-2xl max-h-[80vh] overflow-y-auto">
                              <DialogHeader>
                                <DialogTitle className="text-foreground">
                                  Seguimiento - {selectedSeguimiento?.nombre}
                                </DialogTitle>
                              </DialogHeader>
                              {selectedSeguimiento && (
                                <div className="space-y-6">
                                  <div>
                                    <h3 className="font-semibold text-foreground mb-3">Información de la Visita</h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                      <div>
                                        <Label className="text-muted-foreground">Nombre</Label>
                                        <p className="text-foreground">{selectedSeguimiento.nombre}</p>
                                      </div>
                                      <div>
                                        <Label className="text-muted-foreground">Teléfono</Label>
                                        <p className="text-foreground">{selectedSeguimiento.telefono}</p>
                                      </div>
                                      <div className="md:col-span-2">
                                        <Label className="text-muted-foreground">Dirección</Label>
                                        <p className="text-foreground">{selectedSeguimiento.direccion}</p>
                                      </div>
                                      <div className="md:col-span-2">
                                        <Label className="text-muted-foreground">Referencia</Label>
                                        <p className="text-foreground">{selectedSeguimiento.referencia}</p>
                                      </div>
                                      <div>
                                        <Label className="text-muted-foreground">Invitado por</Label>
                                        <p className="text-foreground">{selectedSeguimiento.invitadoPor}</p>
                                      </div>
                                      <div>
                                        <Label className="text-muted-foreground">Asiste a una iglesia</Label>
                                        <p className="text-foreground">
                                          {selectedSeguimiento.asisteIglesia ? "Sí" : "No"}
                                        </p>
                                      </div>
                                      {selectedSeguimiento.asisteIglesia && (
                                        <div className="md:col-span-2">
                                          <Label className="text-muted-foreground">Nombre de la iglesia</Label>
                                          <p className="text-foreground">{selectedSeguimiento.iglesia}</p>
                                        </div>
                                      )}
                                      <div>
                                        <Label className="text-muted-foreground">Tipo</Label>
                                        <p className="text-foreground">{selectedSeguimiento.tipo}</p>
                                      </div>
                                      <div>
                                        <Label className="text-muted-foreground">Decisión</Label>
                                        <p className="text-foreground">{selectedSeguimiento.decision}</p>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              )}
                            </DialogContent>
                          </Dialog>
                          <Dialog
                            open={showNotas && selectedSeguimiento?.id === seguimiento.id}
                            onOpenChange={setShowNotas}
                          >
                            <DialogTrigger asChild>
                              <Button
                                variant="default"
                                size="sm"
                                className="flex-1 md:flex-initial bg-accent text-accent-foreground hover:bg-accent/90"
                                onClick={() => setSelectedSeguimiento(seguimiento)}
                              >
                                Actualizar
                              </Button>
                            </DialogTrigger>
                            <DialogContent className="bg-card border-border max-w-2xl max-h-[80vh] overflow-y-auto">
                              <DialogHeader>
                                <DialogTitle className="text-foreground">
                                  Notas de Seguimiento - {selectedSeguimiento?.nombre}
                                </DialogTitle>
                              </DialogHeader>
                              {selectedSeguimiento && (
                                <div className="space-y-4">
                                  <div className="space-y-3">
                                    {selectedSeguimiento.notas.map((nota) => (
                                      <div key={nota.id} className="p-4 border border-border rounded-lg bg-secondary/50">
                                        <div className="flex justify-between items-start mb-2">
                                          <span className="text-sm font-medium text-foreground">{nota.autor}</span>
                                          <span className="text-xs text-muted-foreground">{nota.fecha}</span>
                                        </div>
                                        <p className="text-sm text-foreground">{nota.contenido}</p>
                                      </div>
                                    ))}
                                  </div>

                                  <div className="space-y-3 pt-4 border-t border-border">
                                    <Label htmlFor="newNota" className="text-foreground">
                                      Agregar Nueva Nota
                                    </Label>
                                    <Textarea
                                      id="newNota"
                                      placeholder="Escribe tu nota aquí..."
                                      value={newNota}
                                      onChange={(e) => setNewNota(e.target.value)}
                                      className="bg-secondary border-border text-foreground min-h-24"
                                    />
                                    <Button
                                      onClick={handleAddNota}
                                      className="w-full bg-accent text-accent-foreground hover:bg-accent/90"
                                    >
                                      Guardar Nota
                                    </Button>
                                  </div>
                                </div>
                              )}
                            </DialogContent>
                          </Dialog>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

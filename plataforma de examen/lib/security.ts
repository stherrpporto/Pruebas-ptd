// Security monitoring and enforcement utilities
export interface SecurityViolation {
  type: string
  timestamp: Date
  description: string
  severity: "low" | "medium" | "high"
}

export class SecurityMonitor {
  private violations: SecurityViolation[] = []
  private isActive = true
  private onViolationCallback?: (violation: SecurityViolation) => void
  private onTerminateCallback?: () => void

  constructor(onViolation?: (violation: SecurityViolation) => void, onTerminate?: () => void) {
    this.onViolationCallback = onViolation
    this.onTerminateCallback = onTerminate
    this.initializeMonitoring()
  }

  private initializeMonitoring() {
    // Prevent text selection
    document.addEventListener("selectstart", this.preventSelection)
    document.addEventListener("dragstart", this.preventDrag)

    // Monitor visibility changes (tab switching, minimizing)
    document.addEventListener("visibilitychange", this.handleVisibilityChange)

    // Monitor keyboard shortcuts
    document.addEventListener("keydown", this.handleKeyDown)

    // Prevent right-click context menu
    document.addEventListener("contextmenu", this.handleContextMenu)

    // Monitor window focus
    window.addEventListener("blur", this.handleWindowBlur)
    window.addEventListener("focus", this.handleWindowFocus)

    // Prevent printing
    window.addEventListener("beforeprint", this.handleBeforePrint)

    // Monitor developer tools
    this.monitorDevTools()

    // Prevent page unload without confirmation
    window.addEventListener("beforeunload", this.handleBeforeUnload)
  }

  private preventSelection = (e: Event) => {
    e.preventDefault()
    this.addViolation({
      type: "text_selection",
      timestamp: new Date(),
      description: "Intento de seleccionar texto",
      severity: "medium",
    })
  }

  private preventDrag = (e: Event) => {
    e.preventDefault()
    this.addViolation({
      type: "drag_attempt",
      timestamp: new Date(),
      description: "Intento de arrastrar contenido",
      severity: "medium",
    })
  }

  private handleVisibilityChange = () => {
    if (document.hidden && this.isActive) {
      this.addViolation({
        type: "tab_switch",
        timestamp: new Date(),
        description: "Cambio de pestaña o minimización de ventana",
        severity: "high",
      })
      this.terminate()
    }
  }

  private handleKeyDown = (e: KeyboardEvent) => {
    const forbiddenKeys = [
      // Copy, paste, select all, save, print
      { ctrl: true, key: "c", description: "Intento de copiar (Ctrl+C)" },
      { ctrl: true, key: "v", description: "Intento de pegar (Ctrl+V)" },
      { ctrl: true, key: "a", description: "Intento de seleccionar todo (Ctrl+A)" },
      { ctrl: true, key: "s", description: "Intento de guardar (Ctrl+S)" },
      { ctrl: true, key: "p", description: "Intento de imprimir (Ctrl+P)" },
      { ctrl: true, key: "x", description: "Intento de cortar (Ctrl+X)" },
      { ctrl: true, key: "z", description: "Intento de deshacer (Ctrl+Z)" },
      { ctrl: true, key: "y", description: "Intento de rehacer (Ctrl+Y)" },

      // Developer tools
      { key: "F12", description: "Intento de abrir herramientas de desarrollador (F12)" },
      { ctrl: true, shift: true, key: "I", description: "Intento de abrir inspector (Ctrl+Shift+I)" },
      { ctrl: true, shift: true, key: "J", description: "Intento de abrir consola (Ctrl+Shift+J)" },
      { ctrl: true, shift: true, key: "C", description: "Intento de abrir inspector de elementos (Ctrl+Shift+C)" },

      // Navigation
      { key: "F5", description: "Intento de recargar página (F5)" },
      { ctrl: true, key: "r", description: "Intento de recargar página (Ctrl+R)" },
      { alt: true, key: "Tab", description: "Intento de cambiar aplicación (Alt+Tab)" },
      { key: "Alt", description: "Intento de usar tecla Alt" },

      // Zoom
      { ctrl: true, key: "+", description: "Intento de hacer zoom (Ctrl++)" },
      { ctrl: true, key: "-", description: "Intento de hacer zoom (Ctrl+-)" },
      { ctrl: true, key: "0", description: "Intento de resetear zoom (Ctrl+0)" },
    ]

    for (const forbidden of forbiddenKeys) {
      const ctrlMatch = forbidden.ctrl ? e.ctrlKey || e.metaKey : !e.ctrlKey && !e.metaKey
      const shiftMatch = forbidden.shift ? e.shiftKey : !e.shiftKey
      const altMatch = forbidden.alt ? e.altKey : !e.altKey
      const keyMatch = e.key.toLowerCase() === forbidden.key.toLowerCase()

      if (ctrlMatch && shiftMatch && altMatch && keyMatch) {
        e.preventDefault()
        e.stopPropagation()
        this.addViolation({
          type: "keyboard_shortcut",
          timestamp: new Date(),
          description: forbidden.description,
          severity: "high",
        })
        this.terminate()
        return
      }
    }
  }

  private handleContextMenu = (e: Event) => {
    e.preventDefault()
    this.addViolation({
      type: "context_menu",
      timestamp: new Date(),
      description: "Intento de usar menú contextual (clic derecho)",
      severity: "medium",
    })
  }

  private handleWindowBlur = () => {
    if (this.isActive) {
      this.addViolation({
        type: "window_blur",
        timestamp: new Date(),
        description: "Pérdida de foco de la ventana",
        severity: "high",
      })
      this.terminate()
    }
  }

  private handleWindowFocus = () => {
    // Window regained focus - this might be legitimate
  }

  private handleBeforePrint = (e: Event) => {
    e.preventDefault()
    this.addViolation({
      type: "print_attempt",
      timestamp: new Date(),
      description: "Intento de imprimir la página",
      severity: "high",
    })
    this.terminate()
  }

  private handleBeforeUnload = (e: BeforeUnloadEvent) => {
    if (this.isActive) {
      e.preventDefault()
      e.returnValue = "¿Estás seguro de que quieres salir del examen? Tu progreso se perderá."
    }
  }

  private monitorDevTools() {
    // Monitor console access
    const originalConsole = window.console
    window.console = {
      ...originalConsole,
      log: (...args) => {
        this.addViolation({
          type: "console_access",
          timestamp: new Date(),
          description: "Intento de usar la consola del navegador",
          severity: "high",
        })
        this.terminate()
      },
    }

    // Monitor window size changes (dev tools opening)
    let windowHeight = window.innerHeight
    let windowWidth = window.innerWidth

    setInterval(() => {
      if (Math.abs(window.innerHeight - windowHeight) > 100 || Math.abs(window.innerWidth - windowWidth) > 100) {
        this.addViolation({
          type: "window_resize",
          timestamp: new Date(),
          description: "Cambio significativo en el tamaño de ventana (posible apertura de herramientas)",
          severity: "high",
        })
        this.terminate()
      }
      windowHeight = window.innerHeight
      windowWidth = window.innerWidth
    }, 1000)
  }

  private addViolation(violation: SecurityViolation) {
    this.violations.push(violation)
    console.log(`[SECURITY] ${violation.description}`)

    if (this.onViolationCallback) {
      this.onViolationCallback(violation)
    }

    // Auto-terminate on high severity violations
    if (violation.severity === "high") {
      setTimeout(() => this.terminate(), 500)
    }
  }

  private terminate() {
    if (!this.isActive) return

    this.isActive = false
    console.log("[SECURITY] Session terminated due to security violation")

    if (this.onTerminateCallback) {
      this.onTerminateCallback()
    }
  }

  public getViolations(): SecurityViolation[] {
    return [...this.violations]
  }

  public isSessionActive(): boolean {
    return this.isActive
  }

  public destroy() {
    this.isActive = false
    document.removeEventListener("selectstart", this.preventSelection)
    document.removeEventListener("dragstart", this.preventDrag)
    document.removeEventListener("visibilitychange", this.handleVisibilityChange)
    document.removeEventListener("keydown", this.handleKeyDown)
    document.removeEventListener("contextmenu", this.handleContextMenu)
    window.removeEventListener("blur", this.handleWindowBlur)
    window.removeEventListener("focus", this.handleWindowFocus)
    window.removeEventListener("beforeprint", this.handleBeforePrint)
    window.removeEventListener("beforeunload", this.handleBeforeUnload)
  }
}

// Utility function to disable text selection via CSS
export function disableTextSelection() {
  const style = document.createElement("style")
  style.textContent = `
    * {
      -webkit-user-select: none !important;
      -moz-user-select: none !important;
      -ms-user-select: none !important;
      user-select: none !important;
      -webkit-touch-callout: none !important;
      -webkit-tap-highlight-color: transparent !important;
    }
    
    input, textarea {
      -webkit-user-select: text !important;
      -moz-user-select: text !important;
      -ms-user-select: text !important;
      user-select: text !important;
    }
  `
  document.head.appendChild(style)
}

// Utility to hide cursor when not over interactive elements
export function restrictCursor() {
  const style = document.createElement("style")
  style.textContent = `
    * {
      cursor: default !important;
    }
    
    button, a, input, textarea, select {
      cursor: pointer !important;
    }
  `
  document.head.appendChild(style)
}

// Andradino AI Chat Widget JavaScript
// Handles chat functionality and backend communication

class AndradinoChat {
  constructor() {
    this.widget = document.getElementById("andradinoWidget")
    this.toggleBtn = document.getElementById("andradinoToggle")
    this.minimizeBtn = document.getElementById("andradinoMinimize")
    this.closeBtn = document.getElementById("andradinoClose")
    this.messagesContainer = document.getElementById("andradinoMessages")
    this.input = document.getElementById("andradinoInput")
    this.sendBtn = document.getElementById("andradinoSend")
    this.badge = document.getElementById("andradinoBadge")

    // Backend API base URL - configurada para sua hospedagem
    this.apiBaseUrl = "https://armazenar-production.up.railway.app"

    // State
    this.isMinimized = false
    this.messageCount = 0

    // Verificação de elementos
    if (!this.widget || !this.toggleBtn) {
      console.error('Elementos do chat Andradino não encontrados!');
      console.log('Widget:', this.widget);
      console.log('Toggle Button:', this.toggleBtn);
      return;
    }

    this.init()
  }

  init() {
    console.log('Inicializando Andradino Chat...');

    // Event listeners
    this.toggleBtn.addEventListener("click", () => this.show())
    this.minimizeBtn.addEventListener("click", () => this.minimize())
    this.closeBtn.addEventListener("click", () => this.minimize())
    this.sendBtn.addEventListener("click", () => this.sendMessage())

    // Enter key to send
    this.input.addEventListener("keypress", (e) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault()
        this.sendMessage()
      }
    })

    // Auto-focus input when widget is shown
    this.input.addEventListener("focus", () => {
      this.clearBadge()
    })

    // Start minimized
    this.minimize()

    console.log('Andradino Chat inicializado com sucesso!');
  }

  show() {
    this.widget.classList.remove("minimized")
    this.toggleBtn.classList.remove("visible")
    this.isMinimized = false
    this.input.focus()
    this.clearBadge()
  }

  minimize() {
    this.widget.classList.add("minimized")
    this.toggleBtn.classList.add("visible")
    this.isMinimized = true
  }

  clearBadge() {
    this.messageCount = 0
    this.badge.textContent = "0"
    this.badge.style.display = "none"
  }

  updateBadge() {
    if (this.isMinimized) {
      this.messageCount++
      this.badge.textContent = this.messageCount
      this.badge.style.display = "flex"
    }
  }

  async sendMessage() {
    const message = this.input.value.trim()

    if (!message) return

    // Clear input
    this.input.value = ""

    // Add user message to chat
    this.addMessage(message, "user")

    // Show typing indicator
    this.showTypingIndicator()

    // Disable send button
    this.sendBtn.disabled = true

    try {
      console.log('Enviando mensagem para:', `${this.apiBaseUrl}/andradino/perguntar`);

      // Call backend API
      const response = await fetch(`${this.apiBaseUrl}/andradino/perguntar`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ pergunta: message }),
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const aiResponse = await response.text()
      console.log('Resposta recebida:', aiResponse);

      // Remove typing indicator
      this.removeTypingIndicator()

      // Add AI response to chat
      this.addMessage(aiResponse, "bot")

      // Update badge if minimized
      this.updateBadge()
    } catch (error) {
      console.error("Error communicating with Andradino:", error)
      this.removeTypingIndicator()
      this.addMessage("Desculpe, ocorreu um erro ao processar sua pergunta. Por favor, tente novamente.", "bot", true)
    } finally {
      // Re-enable send button
      this.sendBtn.disabled = false
      this.input.focus()
    }
  }

  addMessage(text, type, isError = false) {
    const messageDiv = document.createElement("div")
    messageDiv.className = `andradino-message andradino-${type}`

    const avatar = document.createElement("div")
    avatar.className = "andradino-avatar"
    avatar.innerHTML = type === "bot" ? '<i class="fas fa-robot"></i>' : '<i class="fas fa-user"></i>'

    const bubble = document.createElement("div")
    bubble.className = "andradino-bubble"

    if (isError) {
      bubble.classList.add("andradino-error")
    }

    bubble.textContent = text

    messageDiv.appendChild(avatar)
    messageDiv.appendChild(bubble)

    this.messagesContainer.appendChild(messageDiv)

    // Scroll to bottom
    this.scrollToBottom()
  }

  showTypingIndicator() {
    const typingDiv = document.createElement("div")
    typingDiv.className = "andradino-message andradino-bot"
    typingDiv.id = "andradinoTyping"

    const avatar = document.createElement("div")
    avatar.className = "andradino-avatar"
    avatar.innerHTML = '<i class="fas fa-robot"></i>'

    const bubble = document.createElement("div")
    bubble.className = "andradino-bubble"

    const typing = document.createElement("div")
    typing.className = "andradino-typing"
    typing.innerHTML = "<span></span><span></span><span></span>"

    bubble.appendChild(typing)
    typingDiv.appendChild(avatar)
    typingDiv.appendChild(bubble)

    this.messagesContainer.appendChild(typingDiv)
    this.scrollToBottom()
  }

  removeTypingIndicator() {
    const typingIndicator = document.getElementById("andradinoTyping")
    if (typingIndicator) {
      typingIndicator.remove()
    }
  }

  scrollToBottom() {
    this.messagesContainer.scrollTop = this.messagesContainer.scrollHeight
  }
}

// Initialize Andradino Chat when DOM is ready
document.addEventListener("DOMContentLoaded", () => {
  console.log('DOM Content Loaded - Inicializando Andradino Chat');
  window.andradinoChat = new AndradinoChat()
})

// Fallback initialization in case DOMContentLoaded already fired
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    window.andradinoChat = new AndradinoChat()
  });
} else {
  window.andradinoChat = new AndradinoChat()
}
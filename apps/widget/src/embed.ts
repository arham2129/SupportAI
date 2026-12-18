/*!
 * SupportAI Chat Widget
 * Framework-agnostic embeddable chat widget using Shadow DOM
 * Version: 1.0.0
 */

interface SupportAIConfig {
  widgetKey: string;
  apiUrl?: string;
}

interface ChatbotConfig {
  name: string;
  greetingMessage: string;
  primaryColor: string;
  position: 'BOTTOM_RIGHT' | 'BOTTOM_LEFT';
  avatarUrl?: string | null;
  showBranding: boolean;
}

interface Message {
  id: string;
  role: 'USER' | 'ASSISTANT' | 'SYSTEM';
  content: string;
  createdAt: string;
}

declare global {
  interface Window {
    supportAIConfig?: SupportAIConfig;
  }
}

(function () {
  'use strict';

  const config: SupportAIConfig = window.supportAIConfig || { widgetKey: 'demo' };
  const script = document.currentScript as HTMLScriptElement | null;
  const API_URL = config.apiUrl || (script?.src ? new URL(script.src).origin : 'http://localhost:3001');

  let chatbotConfig: ChatbotConfig | null = null;
  let conversationId: string | null = null;
  let visitorId: string | null = null;
  let isOpen = false;
  let shadowRoot: ShadowRoot | null = null;

  // ============================================================
  // Visitor ID
  // ============================================================
  function getVisitorId(): string {
    if (visitorId) return visitorId;
    const key = 'sai_visitor_id';
    let id = localStorage.getItem(key);
    if (!id) {
      id = 'visitor-' + Date.now() + '-' + Math.random().toString(36).slice(2);
      localStorage.setItem(key, id);
    }
    visitorId = id;
    return id;
  }

  // ============================================================
  // API calls
  // ============================================================
  async function fetchChatbotConfig(): Promise<ChatbotConfig> {
    const resp = await fetch(`${API_URL}/api/v1/widget/${config.widgetKey}/config`);
    if (!resp.ok) throw new Error('Widget not found');
    const data = await resp.json();
    return data.data;
  }

  async function startConversation(): Promise<string> {
    const resp = await fetch(`${API_URL}/api/v1/widget/${config.widgetKey}/conversations`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        visitorId: getVisitorId(),
        metadata: {
          pageUrl: window.location.href,
          userAgent: navigator.userAgent,
          referrer: document.referrer,
        },
      }),
    });
    const data = await resp.json();
    return data.data.conversationId;
  }

  async function sendMessage(content: string): Promise<{ assistantMessage: Message; shouldEscalate: boolean }> {
    if (!conversationId) {
      conversationId = await startConversation();
    }
    const resp = await fetch(
      `${API_URL}/api/v1/widget/${config.widgetKey}/conversations/${conversationId}/messages`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content, visitorId: getVisitorId() }),
      }
    );
    const data = await resp.json();
    return {
      assistantMessage: data.data.assistantMessage,
      shouldEscalate: data.data.shouldEscalate,
    };
  }

  // ============================================================
  // Shadow DOM CSS
  // ============================================================
  function getStyles(primaryColor: string): string {
    const isDark = isColorDark(primaryColor);
    const textOnPrimary = isDark ? '#FFFFFF' : '#000000';

    return `
      * { box-sizing: border-box; margin: 0; padding: 0; }
      
      :host {
        --primary: ${primaryColor};
        --primary-hover: ${adjustColor(primaryColor, -20)};
        --text-on-primary: ${textOnPrimary};
        --bg: #111111;
        --bg-surface: #161616;
        --bg-input: #0D0D0D;
        --border: #1F1F1F;
        --text: #EDEDED;
        --text-muted: #A0A0A0;
        --radius: 12px;
        --user-bubble: var(--primary);
        --bot-bubble: #1A1A1A;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
        font-size: 14px;
      }

      .widget-launcher {
        position: fixed;
        bottom: 24px;
        right: 24px;
        width: 56px;
        height: 56px;
        border-radius: 50%;
        background: var(--primary);
        border: none;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 4px 20px rgba(0,0,0,0.3), 0 0 0 0 var(--primary);
        transition: transform 150ms ease, box-shadow 150ms ease;
        z-index: 9999;
      }

      .widget-launcher:hover {
        transform: scale(1.05);
        box-shadow: 0 6px 24px rgba(0,0,0,0.4);
      }

      .widget-launcher:active { transform: scale(0.96); }

      .launcher-icon { width: 24px; height: 24px; color: var(--text-on-primary); transition: all 200ms ease; }

      .widget-window {
        position: fixed;
        bottom: 96px;
        right: 24px;
        width: 360px;
        height: 560px;
        max-height: calc(100vh - 96px);
        border-radius: var(--radius);
        background: var(--bg);
        border: 1px solid var(--border);
        box-shadow: 0 24px 64px rgba(0,0,0,0.4);
        display: flex;
        flex-direction: column;
        overflow: hidden;
        z-index: 9998;
        transform-origin: bottom right;
        transition: transform 200ms cubic-bezier(0.16, 1, 0.3, 1), opacity 200ms ease;
      }

      .widget-window.hidden {
        transform: scale(0.85) translateY(8px);
        opacity: 0;
        pointer-events: none;
      }

      .widget-header {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 16px;
        background: var(--primary);
        color: var(--text-on-primary);
        flex-shrink: 0;
      }

      .bot-avatar {
        width: 36px;
        height: 36px;
        border-radius: 50%;
        background: rgba(255,255,255,0.2);
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 18px;
        flex-shrink: 0;
        overflow: hidden;
      }

      .bot-avatar img { width: 100%; height: 100%; object-fit: cover; }

      .header-title { font-weight: 600; font-size: 14px; }
      .header-sub { font-size: 11px; opacity: 0.8; }

      .close-btn {
        margin-left: auto;
        background: transparent;
        border: none;
        cursor: pointer;
        color: var(--text-on-primary);
        opacity: 0.7;
        padding: 4px;
        border-radius: 6px;
        display: flex;
      }

      .close-btn:hover { opacity: 1; }

      .messages-area {
        flex: 1;
        overflow-y: auto;
        padding: 16px;
        display: flex;
        flex-direction: column;
        gap: 12px;
        scroll-behavior: smooth;
      }

      .messages-area::-webkit-scrollbar { width: 4px; }
      .messages-area::-webkit-scrollbar-thumb { background: var(--border); border-radius: 2px; }

      .message { display: flex; flex-direction: column; gap: 4px; }
      .message.user { align-items: flex-end; }
      .message.bot { align-items: flex-start; }

      .bubble {
        padding: 8px 12px;
        border-radius: 12px;
        font-size: 13px;
        line-height: 1.5;
        max-width: 85%;
        white-space: pre-wrap;
        word-break: break-word;
      }

      .message.user .bubble {
        background: var(--user-bubble);
        color: var(--text-on-primary);
        border-bottom-right-radius: 4px;
      }

      .message.bot .bubble {
        background: var(--bot-bubble);
        color: var(--text);
        border-bottom-left-radius: 4px;
        border: 1px solid var(--border);
      }

      .message-time {
        font-size: 10px;
        color: var(--text-muted);
        padding: 0 4px;
      }

      .escalation-notice {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        padding: 8px 12px;
        background: rgba(59,130,246,0.1);
        border: 1px solid rgba(59,130,246,0.2);
        border-radius: 8px;
        font-size: 12px;
        color: #93C5FD;
      }

      .typing-indicator {
        display: flex;
        gap: 4px;
        padding: 10px 12px;
        background: var(--bot-bubble);
        border: 1px solid var(--border);
        border-radius: 12px;
        border-bottom-left-radius: 4px;
        width: max-content;
      }

      .typing-dot {
        width: 6px; height: 6px;
        background: var(--text-muted);
        border-radius: 50%;
        animation: bounce 1s infinite;
      }

      .typing-dot:nth-child(2) { animation-delay: 0.15s; }
      .typing-dot:nth-child(3) { animation-delay: 0.3s; }

      @keyframes bounce {
        0%, 100% { transform: translateY(0); }
        50% { transform: translateY(-4px); }
      }

      .input-area {
        padding: 12px;
        border-top: 1px solid var(--border);
        flex-shrink: 0;
        background: var(--bg-surface);
      }

      .input-row {
        display: flex;
        gap: 8px;
        align-items: flex-end;
      }

      .chat-input {
        flex: 1;
        background: var(--bg-input);
        border: 1px solid var(--border);
        border-radius: 8px;
        color: var(--text);
        font-size: 13px;
        padding: 8px 12px;
        resize: none;
        font-family: inherit;
        min-height: 36px;
        max-height: 120px;
        outline: none;
        transition: border-color 150ms ease;
        line-height: 1.5;
        overflow-y: auto;
      }

      .chat-input::placeholder { color: var(--text-muted); }
      .chat-input:focus { border-color: var(--primary); }

      .send-btn {
        width: 36px;
        height: 36px;
        border-radius: 8px;
        background: var(--primary);
        border: none;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        color: var(--text-on-primary);
        flex-shrink: 0;
        transition: background 150ms, transform 100ms;
      }

      .send-btn:hover { background: var(--primary-hover); }
      .send-btn:active { transform: scale(0.93); }
      .send-btn:disabled { opacity: 0.4; cursor: not-allowed; }

      .branding {
        text-align: center;
        padding: 8px;
        font-size: 10px;
        color: var(--text-muted);
      }

      .branding a { color: var(--primary); text-decoration: none; }

      @media (max-width: 480px) {
        .widget-window {
          right: 0; left: 0; bottom: 0;
          width: 100%; height: 80vh;
          border-radius: var(--radius) var(--radius) 0 0;
          max-height: 80vh;
        }
        .widget-launcher { right: 16px; bottom: 16px; }
      }
    `;
  }

  function isColorDark(hex: string): boolean {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    return luminance < 0.5;
  }

  function adjustColor(hex: string, amount: number): string {
    const r = Math.max(0, Math.min(255, parseInt(hex.slice(1, 3), 16) + amount));
    const g = Math.max(0, Math.min(255, parseInt(hex.slice(3, 5), 16) + amount));
    const b = Math.max(0, Math.min(255, parseInt(hex.slice(5, 7), 16) + amount));
    return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
  }

  // ============================================================
  // Widget HTML
  // ============================================================
  function buildHTML(cfg: ChatbotConfig): string {
    const avatarContent = cfg.avatarUrl
      ? `<img src="${cfg.avatarUrl}" alt="${cfg.name}" />`
      : '🤖';

    const isRight = cfg.position !== 'BOTTOM_LEFT';

    return `
      <button class="widget-launcher" id="sai-launcher" aria-label="Open chat" style="${isRight ? '' : 'right: auto; left: 24px;'}">
        <svg class="launcher-icon" id="sai-chat-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M12 2C6.477 2 2 6.477 2 12c0 1.821.487 3.53 1.338 5L2.5 21.5l4.5-.838A9.955 9.955 0 0012 22c5.523 0 10-4.477 10-10S17.523 2 12 2z" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round"/>
          <path d="M8 10h8M8 14h5" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"/>
        </svg>
        <svg class="launcher-icon hidden" id="sai-close-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
        </svg>
      </button>

      <div class="widget-window hidden" id="sai-window" role="dialog" aria-label="${cfg.name}" style="${isRight ? '' : 'right: auto; left: 24px;'}">
        <div class="widget-header">
          <div class="bot-avatar">${avatarContent}</div>
          <div>
            <div class="header-title">${cfg.name}</div>
            <div class="header-sub">Typically replies instantly ✦</div>
          </div>
          <button class="close-btn" id="sai-close-btn" aria-label="Close chat">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
            </svg>
          </button>
        </div>

        <div class="messages-area" id="sai-messages">
          <!-- Greeting -->
          <div class="message bot">
            <div class="bubble">${cfg.greetingMessage}</div>
            <span class="message-time">Just now</span>
          </div>
        </div>

        <div class="input-area">
          <div class="input-row">
            <textarea
              id="sai-input"
              class="chat-input"
              placeholder="Type a message..."
              rows="1"
              aria-label="Chat message"
            ></textarea>
            <button id="sai-send" class="send-btn" aria-label="Send message">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <path d="M22 2L11 13M22 2L15 22l-4-9-9-4 20-7z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </button>
          </div>
          ${cfg.showBranding ? '<div class="branding">Powered by <a href="https://supportai.app" target="_blank">SupportAI</a></div>' : ''}
        </div>
      </div>
    `;
  }

  // ============================================================
  // Messages
  // ============================================================
  function appendMessage(role: 'user' | 'bot', content: string): void {
    const messages = shadowRoot?.getElementById('sai-messages');
    if (!messages) return;

    const div = document.createElement('div');
    div.className = `message ${role}`;
    div.innerHTML = `
      <div class="bubble">${escapeHtml(content)}</div>
      <span class="message-time">Just now</span>
    `;
    messages.appendChild(div);
    messages.scrollTop = messages.scrollHeight;
  }

  function showTyping(): HTMLElement | null {
    const messages = shadowRoot?.getElementById('sai-messages');
    if (!messages) return null;
    const div = document.createElement('div');
    div.className = 'message bot';
    div.innerHTML = `
      <div class="typing-indicator">
        <div class="typing-dot"></div>
        <div class="typing-dot"></div>
        <div class="typing-dot"></div>
      </div>
    `;
    div.id = 'sai-typing';
    messages.appendChild(div);
    messages.scrollTop = messages.scrollHeight;
    return div;
  }

  function showEscalation(): void {
    const messages = shadowRoot?.getElementById('sai-messages');
    if (!messages) return;
    const div = document.createElement('div');
    div.innerHTML = `
      <div class="escalation-notice">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="1.75"/>
          <path d="M12 8v4M12 16h.01" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"/>
        </svg>
        A human agent has been notified and will join shortly.
      </div>
    `;
    messages.appendChild(div);
    messages.scrollTop = messages.scrollHeight;
  }

  function escapeHtml(html: string): string {
    return html
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/\n/g, '<br>');
  }

  // ============================================================
  // Toggle
  // ============================================================
  function openWidget(): void {
    isOpen = true;
    const win = shadowRoot?.getElementById('sai-window');
    const chatIcon = shadowRoot?.getElementById('sai-chat-icon');
    const closeIcon = shadowRoot?.getElementById('sai-close-icon');
    win?.classList.remove('hidden');
    chatIcon?.classList.add('hidden');
    closeIcon?.classList.remove('hidden');
    shadowRoot?.getElementById('sai-input')?.focus();
  }

  function closeWidget(): void {
    isOpen = false;
    const win = shadowRoot?.getElementById('sai-window');
    const chatIcon = shadowRoot?.getElementById('sai-chat-icon');
    const closeIcon = shadowRoot?.getElementById('sai-close-icon');
    win?.classList.add('hidden');
    chatIcon?.classList.remove('hidden');
    closeIcon?.classList.add('hidden');
  }

  // ============================================================
  // Send handler
  // ============================================================
  async function handleSend(): Promise<void> {
    const input = shadowRoot?.getElementById('sai-input') as HTMLTextAreaElement | null;
    const sendBtn = shadowRoot?.getElementById('sai-send') as HTMLButtonElement | null;
    if (!input || !sendBtn) return;

    const content = input.value.trim();
    if (!content) return;

    input.value = '';
    input.style.height = 'auto';
    appendMessage('user', content);
    sendBtn.disabled = true;

    const typing = showTyping();

    try {
      const { assistantMessage, shouldEscalate } = await sendMessage(content);
      typing?.remove();
      appendMessage('bot', assistantMessage.content);
      if (shouldEscalate) showEscalation();
    } catch (err) {
      typing?.remove();
      appendMessage('bot', "I'm sorry, I'm having trouble connecting right now. Please try again in a moment.");
    } finally {
      sendBtn.disabled = false;
      input.focus();
    }
  }

  // ============================================================
  // Init
  // ============================================================
  async function init(): Promise<void> {
    try {
      chatbotConfig = await fetchChatbotConfig();
    } catch {
      console.warn('[SupportAI] Failed to fetch widget config. Using defaults.');
      chatbotConfig = {
        name: 'Support',
        greetingMessage: 'Hi! How can I help you today?',
        primaryColor: '#6366F1',
        position: 'BOTTOM_RIGHT',
        showBranding: true,
      };
    }

    // Create host element with Shadow DOM
    const host = document.createElement('div');
    host.id = 'supportai-widget-host';
    document.body.appendChild(host);

    shadowRoot = host.attachShadow({ mode: 'open' });

    // Inject styles
    const style = document.createElement('style');
    style.textContent = getStyles(chatbotConfig.primaryColor);
    shadowRoot.appendChild(style);

    // Inject HTML
    const container = document.createElement('div');
    container.innerHTML = buildHTML(chatbotConfig);
    while (container.firstChild) {
      shadowRoot.appendChild(container.firstChild);
    }

    // Event listeners
    shadowRoot.getElementById('sai-launcher')?.addEventListener('click', () => {
      isOpen ? closeWidget() : openWidget();
    });

    shadowRoot.getElementById('sai-close-btn')?.addEventListener('click', closeWidget);

    const sendBtn = shadowRoot.getElementById('sai-send');
    sendBtn?.addEventListener('click', handleSend);

    const input = shadowRoot.getElementById('sai-input') as HTMLTextAreaElement | null;
    input?.addEventListener('keydown', (e: KeyboardEvent) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleSend();
      }
    });

    // Auto-resize textarea
    input?.addEventListener('input', () => {
      if (!input) return;
      input.style.height = 'auto';
      input.style.height = Math.min(input.scrollHeight, 120) + 'px';
    });

    // Keyboard shortcut
    document.addEventListener('keydown', (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === '/') {
        isOpen ? closeWidget() : openWidget();
      }
    });
  }

  // Run on DOMContentLoaded or immediately if already loaded
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

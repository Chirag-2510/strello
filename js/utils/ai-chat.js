// ═══════════════════════════════════════════
// Strello — AI Chat Panel
// ═══════════════════════════════════════════



let chatOpen = false;
let chatMessages = [];

export function initChat() {
  const toggle = document.getElementById('ai-chat-toggle');
  const panel = document.getElementById('ai-chat-panel');
  const input = document.getElementById('ai-chat-input');
  const sendBtn = document.getElementById('ai-chat-send');

  toggle.addEventListener('click', () => {
    chatOpen = !chatOpen;
    panel.classList.toggle('hidden', !chatOpen);
    toggle.innerHTML = chatOpen ? '✕' : '🤖';
    if (chatOpen && chatMessages.length === 0) {
      addAIMessage('Hey! 👋 I\'m Strello AI. 12-day streak and counting — what do you want to crush today?');
    }
  });

  sendBtn.addEventListener('click', () => sendMessage(input));
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  });
}

function sendMessage(input) {
  const text = input.value.trim();
  if (!text) return;
  
  input.value = '';
  addUserMessage(text);
  
  // Show typing indicator
  showTyping();
  
  // Simulate AI response delay
  setTimeout(() => {
    hideTyping();
    const response = getAIResponse(text);
    addAIMessage(response);
  }, 800 + Math.random() * 1200);
}

function addUserMessage(text) {
  chatMessages.push({ role: 'user', text });
  const container = document.getElementById('ai-chat-messages');
  const bubble = document.createElement('div');
  bubble.className = 'chat-bubble chat-bubble--user';
  bubble.textContent = text;
  container.appendChild(bubble);
  container.scrollTop = container.scrollHeight;
}

function addAIMessage(text) {
  chatMessages.push({ role: 'ai', text });
  const container = document.getElementById('ai-chat-messages');
  const bubble = document.createElement('div');
  bubble.className = 'chat-bubble chat-bubble--ai';
  bubble.textContent = text;
  container.appendChild(bubble);
  container.scrollTop = container.scrollHeight;
}

function showTyping() {
  const container = document.getElementById('ai-chat-messages');
  const typing = document.createElement('div');
  typing.className = 'typing-indicator';
  typing.id = 'typing-indicator';
  typing.innerHTML = '<span></span><span></span><span></span>';
  container.appendChild(typing);
  container.scrollTop = container.scrollHeight;
}

function hideTyping() {
  const el = document.getElementById('typing-indicator');
  if (el) el.remove();
}

function getAIResponse(text) {
  const lower = text.toLowerCase();
  
  if (/scan|inbox|email/i.test(lower)) return 'I\'ll scan your inbox for study materials. Head to the Inbox Scanner page!';
  if (/duel|challenge/i.test(lower)) return 'Ready for a duel? Go to Deadline Duels and pick your opponent!';
  if (/graph|concept/i.test(lower)) return 'Check your Knowledge Graph to see how your concepts connect.';
  if (/schedule|session|study/i.test(lower)) return 'Your next study session is on your Schedule page. Want me to create a new one?';
  if (/streak|score|rank/i.test(lower)) return 'Check the Wall of Fame to see where you stand on the leaderboard!';
  
  const defaults = [
    'On it. What subject should I focus on?',
    'Tell me more — are we talking ML, Chem, Math, or History?',
    'I\'m ready when you are. Try "scan inbox" or "create a duel" to get started.',
    'Solid question. Let me check your knowledge graph for that…',
    'Your next study session is coming up. Want me to reschedule?',
  ];
  
  return defaults[Math.floor(Math.random() * defaults.length)];
}

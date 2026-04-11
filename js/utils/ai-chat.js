// ═══════════════════════════════════════════
// ScholarSync — AI Chat Panel
// ═══════════════════════════════════════════

import { aiChatResponses } from '../mock-data.js';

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
      addAIMessage('Hey! 👋 I\'m ScholarSync AI. 12-day streak and counting — what do you want to crush today?');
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
  for (const { trigger, response } of aiChatResponses) {
    if (trigger.test(text)) {
      return response.ui_message;
    }
  }
  
  // Default responses
  const defaults = [
    'On it. What subject should I focus on?',
    'Tell me more — are we talking ML, Chem, Math, or History?',
    'I\'m ready when you are. Try "scan inbox" or "create a duel" to get started.',
    'Solid question. Let me check your knowledge graph for that…',
    'Your next study session is tomorrow at 8 AM. Want me to reschedule?',
  ];
  
  return defaults[Math.floor(Math.random() * defaults.length)];
}

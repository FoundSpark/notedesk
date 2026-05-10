/** 单条消息 */
export interface Message {
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  savedAsNote?: boolean;
}

/** 聊天记录 */
export interface Chat {
  id: string;
  notebookId: string;
  messages: Message[];
}

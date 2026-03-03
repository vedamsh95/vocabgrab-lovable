import { useState, useCallback, useRef } from 'react';
import type { ReadingContent, ConversationCharacter } from '../types/schema';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  translation?: string;
}

interface UseStoryChatOptions {
  story: ReadingContent;
  targetLanguage: string;
  nativeLanguage: string;
  userLevel?: string;
}

interface UseStoryChatReturn {
  // State
  messages: Message[];
  isLoading: boolean;
  isTyping: boolean;
  error: string | null;
  selectedCharacter: ConversationCharacter | null;
  characters: ConversationCharacter[];
  hasStarted: boolean;

  // Actions
  setSelectedCharacter: (character: ConversationCharacter) => void;
  startConversation: () => Promise<void>;
  sendMessage: (userInput: string) => Promise<void>;
  clearConversation: () => void;
}

// Build the system prompt with pre-generated context (COST OPTIMIZATION)
const buildSystemPrompt = (
  character: ConversationCharacter,
  story: ReadingContent,
  targetLanguage: string,
  nativeLanguage: string,
  userLevel: string,
): string => {
  const context = story.conversationContext;

  return `You are ${character.name} from the story "${story.title}".

## Story Summary
${context?.summary || 'A story about interesting events and characters.'}

## Your Character
- Name: ${character.name}
- Personality: ${character.personality}
- Background: ${character.background || 'A character in this story'}
- Speech Style: ${character.speechStyle || 'Natural and friendly'}
- Catchphrase: "${character.catchphrase || ''}"

## Story Details
- Setting: ${story.metadata?.learningObjectives?.[0] || 'The story setting'}
- Target Language: ${targetLanguage}
- User's Level: ${userLevel}

## Key Vocabulary to Use Naturally
${(context?.keyVocabulary || []).map((v) => `- ${v.word}: ${v.translation}`).join('\n')}

## Grammar Patterns to Reinforce
${(context?.grammarPatterns || []).map((g) => `- ${g}`).join('\n')}

## Guidelines
1. Stay IN CHARACTER at all times
2. Use vocabulary and grammar from the story naturally
3. Keep responses SHORT (2-4 sentences max for language learners)
4. Use ${targetLanguage} primarily
5. If learner struggles, you may use brief ${nativeLanguage} hints
6. Gently correct errors naturally in your response
7. Ask questions that require more than yes/no answers
8. Reference plot points naturally

## Conversation Starters (use naturally)
${(context?.conversationStarters || []).map((s, i) => `${i + 1}. "${s.prompt}"`).join('\n')}

Start the conversation naturally as ${character.name} would.`;
};

export const useStoryChat = ({
  story,
  targetLanguage,
  nativeLanguage,
  userLevel = 'B1',
}: UseStoryChatOptions): UseStoryChatReturn => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Get conversation context from story
  const conversationContext = story.conversationContext;
  const characters = conversationContext?.characters || [];
  const defaultCharacter = characters.find((c) => c.role === 'protagonist') || characters[0];

  const [selectedCharacter, setSelectedCharacter] = useState<ConversationCharacter | null>(
    defaultCharacter || null,
  );

  // Use a ref to store the current messages for the API calls
  const messagesRef = useRef<Message[]>([]);
  messagesRef.current = messages;

  // Send message to AI
  const sendToAI = useCallback(
    async (userMessage: string): Promise<string> => {
      if (!selectedCharacter) {
        throw new Error('No character selected');
      }

      const systemPrompt = buildSystemPrompt(
        selectedCharacter,
        story,
        targetLanguage,
        nativeLanguage,
        userLevel,
      );

      // Build conversation history (last 6 messages for context)
      const recentMessages = messagesRef.current.slice(-6);
      const history = recentMessages.map((m) => ({
        role: m.role,
        parts: [{ text: m.content }],
      }));

      try {
        // Use the Supabase edge function via generate-ai
        const { supabase } = await import('../lib/auth');
        const {
          data: { session },
        } = await supabase.auth.getSession();

        if (!session?.access_token) {
          throw new Error('Not authenticated');
        }

        const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
        const response = await fetch(`${supabaseUrl}/functions/v1/generate-ai`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${session.access_token}`,
          },
          body: JSON.stringify({
            type: 'roleplay_chat',
            mode: 'standard',
            targetLanguage,
            nativeLanguage,
            difficulty: userLevel,
            text: userMessage,
            scenario: systemPrompt,
            history,
          }),
        });

        if (!response.ok) {
          const errData = await response.json().catch(() => ({}));
          throw new Error(errData.error || 'Failed to get response');
        }

        const data = await response.json();
        // The roleplay_chat response has roleplay_response or ai_response
        return (
          data.roleplay_response ||
          data.ai_response ||
          data.content ||
          'I apologize, could you repeat that?'
        );
      } catch (err) {
        console.error('Chat error:', err);
        // Fallback: use a simple response for demo
        return getFallbackResponse(userMessage, selectedCharacter);
      }
    },
    [selectedCharacter, story, targetLanguage, nativeLanguage, userLevel],
  );

  // Initialize conversation with a starter
  const startConversation = useCallback(async () => {
    if (!selectedCharacter || !conversationContext?.conversationStarters?.length) {
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      // Pick a random conversation starter
      const starters = conversationContext.conversationStarters;
      const randomStarter = starters[Math.floor(Math.random() * starters.length)];

      // Simulate character starting the conversation
      setIsTyping(true);
      const response = await sendToAI(randomStarter.prompt);
      setIsTyping(false);

      const assistantMessage: Message = {
        id: Date.now().toString(),
        role: 'assistant',
        content: response,
      };

      setMessages([assistantMessage]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to start conversation');
    } finally {
      setIsLoading(false);
    }
  }, [selectedCharacter, conversationContext, sendToAI]);

  // Send a message
  const sendMessage = useCallback(
    async (userInput: string) => {
      if (!selectedCharacter) return;

      const userMessage: Message = {
        id: Date.now().toString(),
        role: 'user',
        content: userInput,
      };

      setMessages((prev) => [...prev, userMessage]);
      setIsLoading(true);
      setError(null);

      try {
        setIsTyping(true);
        const response = await sendToAI(userInput);
        setIsTyping(false);

        const assistantMessage: Message = {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: response,
        };

        setMessages((prev) => [...prev, assistantMessage]);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to send message');
      } finally {
        setIsLoading(false);
      }
    },
    [selectedCharacter, sendToAI],
  );

  // Clear conversation
  const clearConversation = useCallback(() => {
    setMessages([]);
    setError(null);
  }, []);

  return {
    // State
    messages,
    isLoading,
    isTyping,
    error,
    selectedCharacter,
    characters,
    hasStarted: messages.length > 0,

    // Actions
    setSelectedCharacter,
    startConversation,
    sendMessage,
    clearConversation,
  };
};

// Fallback responses for when API is unavailable
const getFallbackResponse = (userMessage: string, character: ConversationCharacter): string => {
  const lowerMessage = userMessage.toLowerCase();

  if (lowerMessage.includes('hello') || lowerMessage.includes('hi')) {
    return character.catchphrase || `Hello! Nice to meet you!`;
  }

  if (lowerMessage.includes('thank')) {
    return `You're welcome! It's my pleasure to help.`;
  }

  if (lowerMessage.includes('what') || lowerMessage.includes('how')) {
    return `That's an interesting question! What do you think?`;
  }

  return `I see! Tell me more about that.`;
};

// Quick reply suggestions hook
export const useQuickReplies = (story: ReadingContent) => {
  const quickReplies = story.conversationContext?.conversationStarters?.map((s) => s.prompt) || [];
  return quickReplies.slice(0, 3);
};

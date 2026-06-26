// ===== AI Assistant Screen - Telegram-style Chat =====
import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, spacing, fontSize, fontWeight, borderRadius } from '../utils/theme';
import { ChatBubble, GlassCard } from '../components';
import { ChatMessage, AIMode } from '../types';
import { getChatHistory, saveChatMessage, clearChatHistory } from '../storage';
import { getAIResponse } from '../services/ai';
import { generateId } from '../utils/helpers';

const AI_MODES: { mode: AIMode; icon: string; label: string }[] = [
  { mode: 'Add Entry with AI', icon: '📝', label: 'Add Entry' },
  { mode: 'Daily Reflection', icon: '💭', label: 'Reflection' },
  { mode: 'Earnings Analysis', icon: '💰', label: 'Earnings' },
  { mode: 'Sleep Advice', icon: '😴', label: 'Sleep' },
  { mode: 'Weekly Summary', icon: '📊', label: 'Week' },
  { mode: 'Monthly Summary', icon: '📅', label: 'Month' },
  { mode: 'Ask Anything About My Data', icon: '🤔', label: 'Ask' },
  { mode: 'Convert Rough Text to Clean Diary', icon: '📖', label: 'Diary' },
  { mode: 'Suggest Tomorrow Plan', icon: '📋', label: 'Plan' },
];

const AIScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedMode, setSelectedMode] = useState<AIMode>('Ask Anything About My Data');
  const [showModes, setShowModes] = useState(true);
  const flatListRef = useRef<FlatList>(null);

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    const history = await getChatHistory();
    if (history.length === 0) {
      // Welcome message
      const welcomeMsg: ChatMessage = {
        id: generateId(),
        role: 'assistant',
        content: '🤖 **Welcome to Kaaze AI!**\n\nI can help you track your day, analyze your data, and provide insights.\n\nSelect a mode above or just type naturally!\n\nExample: "Today I woke up at 10am, earned 500 from editing, played games for 2 hours, felt motivated."',
        timestamp: new Date().toISOString(),
      };
      setMessages([welcomeMsg]);
      await saveChatMessage(welcomeMsg);
    } else {
      setMessages(history);
    }
  };

  const sendMessage = async () => {
    if (!inputText.trim() || isLoading) return;
    
    const userMessage: ChatMessage = {
      id: generateId(),
      role: 'user',
      content: inputText.trim(),
      timestamp: new Date().toISOString(),
    };
    
    setMessages(prev => [...prev, userMessage]);
    await saveChatMessage(userMessage);
    setInputText('');
    setIsLoading(true);
    setShowModes(false);
    
    // Scroll to bottom
    setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);
    
    try {
      const response = await getAIResponse(inputText.trim(), selectedMode);
      
      const aiMessage: ChatMessage = {
        id: generateId(),
        role: 'assistant',
        content: response,
        timestamp: new Date().toISOString(),
      };
      
      setMessages(prev => [...prev, aiMessage]);
      await saveChatMessage(aiMessage);
    } catch (error) {
      const errorMessage: ChatMessage = {
        id: generateId(),
        role: 'assistant',
        content: '❌ Sorry, I encountered an error. Please try again or check your AI settings.',
        timestamp: new Date().toISOString(),
      };
      setMessages(prev => [...prev, errorMessage]);
      await saveChatMessage(errorMessage);
    } finally {
      setIsLoading(false);
      setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);
    }
  };

  const handleModeSelect = async (mode: AIMode) => {
    setSelectedMode(mode);
    
    // Auto-generate response for certain modes
    if (['Daily Reflection', 'Weekly Summary', 'Monthly Summary', 'Sleep Advice', 'Earnings Analysis', 'Suggest Tomorrow Plan'].includes(mode)) {
      setIsLoading(true);
      setShowModes(false);
      
      const userMsg: ChatMessage = {
        id: generateId(),
        role: 'user',
        content: `Show me: ${mode}`,
        timestamp: new Date().toISOString(),
      };
      setMessages(prev => [...prev, userMsg]);
      await saveChatMessage(userMsg);
      
      try {
        const response = await getAIResponse('', mode);
        const aiMsg: ChatMessage = {
          id: generateId(),
          role: 'assistant',
          content: response,
          timestamp: new Date().toISOString(),
        };
        setMessages(prev => [...prev, aiMsg]);
        await saveChatMessage(aiMsg);
      } catch (error) {
        const errMsg: ChatMessage = {
          id: generateId(),
          role: 'assistant',
          content: '❌ Could not generate response. Please try again.',
          timestamp: new Date().toISOString(),
        };
        setMessages(prev => [...prev, errMsg]);
        await saveChatMessage(errMsg);
      } finally {
        setIsLoading(false);
        setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);
      }
    }
  };

  const handleClearChat = async () => {
    await clearChatHistory();
    setMessages([]);
    setShowModes(true);
    await loadHistory();
  };

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#0a0a1a', '#0d1127', '#0a0a1a']} style={StyleSheet.absoluteFill} />
      
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>🤖 Kaaze AI</Text>
          <Text style={styles.headerSubtitle}>
            Mode: {selectedMode}
          </Text>
        </View>
        <TouchableOpacity onPress={handleClearChat} style={styles.clearBtn}>
          <Text style={styles.clearBtnText}>Clear</Text>
        </TouchableOpacity>
      </View>

      {/* Mode Selector */}
      {showModes && (
        <View style={styles.modesContainer}>
          <FlatList
            data={AI_MODES}
            horizontal
            showsHorizontalScrollIndicator={false}
            keyExtractor={item => item.mode}
            contentContainerStyle={styles.modesList}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={[styles.modeChip, selectedMode === item.mode && styles.modeChipActive]}
                onPress={() => handleModeSelect(item.mode)}
              >
                <Text style={styles.modeIcon}>{item.icon}</Text>
                <Text style={[styles.modeText, selectedMode === item.mode && styles.modeTextActive]}>
                  {item.label}
                </Text>
              </TouchableOpacity>
            )}
          />
        </View>
      )}

      {/* Chat Messages */}
      <FlatList
        ref={flatListRef}
        data={messages}
        keyExtractor={item => item.id}
        style={styles.messageList}
        contentContainerStyle={styles.messagesContent}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => <ChatBubble message={item} />}
        ListFooterComponent={
          isLoading ? (
            <ChatBubble
              message={{
                id: 'loading',
                role: 'assistant',
                content: '',
                timestamp: new Date().toISOString(),
                isLoading: true,
              }}
            />
          ) : null
        }
        onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
      />

      {/* Input Bar */}
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={90}
      >
        <View style={styles.inputBar}>
          <View style={styles.inputWrapper}>
            <TextInput
              style={styles.input}
              placeholder="Type your message..."
              placeholderTextColor={colors.textTertiary}
              value={inputText}
              onChangeText={setInputText}
              multiline
              maxLength={2000}
              onFocus={() => setShowModes(false)}
            />
          </View>
          <TouchableOpacity
            style={[styles.sendBtn, !inputText.trim() && styles.sendBtnDisabled]}
            onPress={sendMessage}
            disabled={!inputText.trim() || isLoading}
          >
            <LinearGradient
              colors={inputText.trim() ? [colors.primary, colors.accent] : ['rgba(100,100,100,0.3)', 'rgba(100,100,100,0.3)']}
              style={styles.sendBtnGradient}
            >
              <Text style={styles.sendBtnText}>↑</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.lg,
    paddingTop: spacing.xxl,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  headerTitle: {
    color: colors.textPrimary,
    fontSize: fontSize.xl,
    fontWeight: fontWeight.bold,
  },
  headerSubtitle: {
    color: colors.textTertiary,
    fontSize: fontSize.xs,
    marginTop: 2,
  },
  clearBtn: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  clearBtnText: {
    color: colors.textSecondary,
    fontSize: fontSize.sm,
  },
  modesContainer: {
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  modesList: {
    padding: spacing.md,
    gap: spacing.sm,
  },
  modeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.inputBackground,
    marginRight: spacing.sm,
  },
  modeChipActive: {
    borderColor: colors.primary,
    backgroundColor: 'rgba(0, 212, 255, 0.15)',
  },
  modeIcon: {
    fontSize: 14,
  },
  modeText: {
    color: colors.textSecondary,
    fontSize: fontSize.sm,
  },
  modeTextActive: {
    color: colors.primary,
    fontWeight: fontWeight.medium,
  },
  messageList: {
    flex: 1,
  },
  messagesContent: {
    paddingVertical: spacing.md,
  },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    padding: spacing.md,
    paddingBottom: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.borderLight,
    backgroundColor: 'rgba(10, 10, 26, 0.95)',
    gap: spacing.sm,
  },
  inputWrapper: {
    flex: 1,
    backgroundColor: colors.inputBackground,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: borderRadius.xl,
    maxHeight: 100,
  },
  input: {
    color: colors.textPrimary,
    fontSize: fontSize.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    maxHeight: 100,
  },
  sendBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    overflow: 'hidden',
  },
  sendBtnDisabled: {
    opacity: 0.5,
  },
  sendBtnGradient: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendBtnText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: fontWeight.bold,
  },
});

export default AIScreen;

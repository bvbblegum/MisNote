import { useState, useEffect } from 'react';
import { ScrollView, StyleSheet, Pressable, TextInput, Alert, View } from 'react-native';
import { useRouter } from 'expo-router';
import * as SecureStore from 'expo-secure-store';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing, Radius, Colors } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

const KEY_API_KEY = 'ai_api_key';
const KEY_MODEL = 'ai_model';

export default function SettingsScreen() {
  const router = useRouter();
  const theme = useTheme();

  const [apiKey, setApiKey] = useState('');
  const [model, setModel] = useState<'claude' | 'openai' | 'deepseek'>('deepseek');
  const [showKey, setShowKey] = useState(false);

  useEffect(() => {
    (async () => {
      const saved = await SecureStore.getItemAsync(KEY_API_KEY);
      if (saved) setApiKey(saved);
      const savedModel = await SecureStore.getItemAsync(KEY_MODEL);
      if (savedModel === 'openai' || savedModel === 'deepseek' || savedModel === 'claude') {
        setModel(savedModel);
      }
    })();
  }, []);

  const handleSave = async () => {
    if (!apiKey.trim()) {
      Alert.alert('提示', '请输入 API Key');
      return;
    }
    await SecureStore.setItemAsync(KEY_API_KEY, apiKey.trim());
    await SecureStore.setItemAsync(KEY_MODEL, model);
    Alert.alert('保存成功', 'API Key 已安全存储');
  };

  const handleTest = async () => {
    if (!apiKey.trim()) {
      Alert.alert('提示', '请先输入 API Key');
      return;
    }
    try {
      let res: Response;
      if (model === 'claude') {
        res = await fetch('https://api.anthropic.com/v1/messages', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-api-key': apiKey,
            'anthropic-version': '2023-06-01',
          },
          body: JSON.stringify({
            model: 'claude-haiku-4-5',
            max_tokens: 1,
            messages: [{ role: 'user', content: 'hi' }],
          }),
        });
      } else if (model === 'deepseek') {
        res = await fetch('https://api.deepseek.com/v1/models', {
          headers: { 'Authorization': `Bearer ${apiKey}` },
        });
      } else {
        res = await fetch('https://api.openai.com/v1/models', {
          headers: { 'Authorization': `Bearer ${apiKey}` },
        });
      }
      if (res.ok) {
        Alert.alert('连接成功', 'API Key 有效');
      } else if (res.status === 401 || res.status === 403) {
        Alert.alert('连接失败', 'API Key 无效，请检查');
      } else {
        Alert.alert('连接失败', `HTTP ${res.status}`);
      }
    } catch (e: any) {
      Alert.alert('连接失败', e?.message ?? '网络错误');
    }
  };

  return (
    <ThemedView style={styles.page}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <ThemedText type="subtitle" style={styles.title}>AI 分析设置</ThemedText>

        <ThemedView type="backgroundElement" style={styles.card}>
          <ThemedText type="smallBold" style={styles.label}>API Key</ThemedText>
          <ThemedView type="backgroundSelected" style={styles.inputWrap}>
            <TextInput
              value={showKey ? apiKey : apiKey.replace(/./g, '•')}
              onChangeText={setApiKey}
              placeholder="sk-... 或 sk-ant-..."
              placeholderTextColor={theme.textSecondary}
              style={[styles.input, { color: theme.text }]}
              secureTextEntry={!showKey}
              autoCapitalize="none"
            />
          </ThemedView>
          <Pressable onPress={() => setShowKey(!showKey)} style={styles.toggleBtn}>
            <ThemedText type="small" style={{ color: Colors.light.tint }}>
              {showKey ? '隐藏' : '显示'} Key
            </ThemedText>
          </Pressable>
        </ThemedView>

        <ThemedView type="backgroundElement" style={styles.card}>
          <ThemedText type="smallBold" style={styles.label}>模型选择</ThemedText>
          <View style={styles.modelRow}>
            {([
              { key: 'deepseek' as const, label: 'DeepSeek' },
              { key: 'claude' as const, label: 'Claude' },
              { key: 'openai' as const, label: 'OpenAI' },
            ]).map(({ key, label }) => (
              <Pressable
                key={key}
                style={[styles.modelBtn, model === key && styles.modelBtnSelected]}
                onPress={() => setModel(key)}
              >
                <ThemedText style={model === key ? styles.modelTextSelected : {}}>
                  {label}
                </ThemedText>
              </Pressable>
            ))}
          </View>
          {model === 'deepseek' && (
            <ThemedText type="small" themeColor="textSecondary" style={styles.tip}>
              DeepSeek 仅支持文字分析。如有图片题目，系统会自动用本地 OCR 识别文字后再分析。
            </ThemedText>
          )}
        </ThemedView>

        <View style={styles.btnRow}>
          <Pressable style={styles.testBtn} onPress={handleTest}>
            <ThemedText style={{ color: Colors.light.tint, fontWeight: '600' }}>
              测试连接
            </ThemedText>
          </Pressable>
          <Pressable style={styles.saveBtn} onPress={handleSave}>
            <ThemedText style={{ color: '#ffffff', fontWeight: '600' }}>
              保存设置
            </ThemedText>
          </Pressable>
        </View>

        <ThemedView type="backgroundElement" style={styles.infoCard}>
          <ThemedText type="small" themeColor="textSecondary" style={styles.infoText}>
            API Key 使用 expo-secure-store 加密存储在设备本地。{'\n'}
            DeepSeek Key 在 deepseek.com 获取。{'\n'}
            OCR 文字识别使用 Google ML Kit 本地离线引擎（免费，支持中文）。
          </ThemedText>
        </ThemedView>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  scroll: { padding: Spacing.three, paddingBottom: Spacing.six },
  title: { marginBottom: Spacing.four },
  card: {
    borderRadius: Radius.lg, padding: Spacing.four, marginBottom: Spacing.three, gap: Spacing.two,
  },
  label: { marginBottom: Spacing.one },
  inputWrap: { borderRadius: Radius.md, overflow: 'hidden' },
  input: { paddingHorizontal: Spacing.three, paddingVertical: Spacing.two + 2, fontSize: 16 },
  toggleBtn: { alignSelf: 'flex-start' },
  modelRow: { flexDirection: 'row', gap: Spacing.two },
  modelBtn: {
    paddingHorizontal: Spacing.four, paddingVertical: Spacing.two,
    borderRadius: Radius.md, borderWidth: 1.5, borderColor: '#D1D5DB',
  },
  modelBtnSelected: { borderColor: Colors.light.tint, backgroundColor: Colors.light.tint + '15' },
  modelTextSelected: { color: Colors.light.tint, fontWeight: '600' },
  tip: { marginTop: Spacing.two, lineHeight: 18 },
  btnRow: { flexDirection: 'row', gap: Spacing.three, marginTop: Spacing.two },
  testBtn: {
    flex: 1, borderRadius: Radius.md, paddingVertical: Spacing.three,
    alignItems: 'center', borderWidth: 1.5, borderColor: Colors.light.tint,
  },
  saveBtn: {
    flex: 1, borderRadius: Radius.md, paddingVertical: Spacing.three,
    alignItems: 'center', backgroundColor: Colors.light.tint,
  },
  infoCard: { borderRadius: Radius.lg, padding: Spacing.four, marginTop: Spacing.four },
  infoText: { lineHeight: 20 },
});

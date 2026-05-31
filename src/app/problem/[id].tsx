import { useState } from 'react';
import { ScrollView, StyleSheet, Pressable, Alert, View, TextInput } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Image } from 'expo-image';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { DifficultyStars } from '@/components/difficulty-stars';
import { Spacing, Radius, Shadows, Colors } from '@/constants/theme';
import {
  getProblemById,
  deleteProblem,
  updateProblem,
  markReviewed,
} from '@/database/problems';
import * as SecureStore from 'expo-secure-store';
import { getSubjectById } from '@/database/subjects';
import { analyzeProblem, chatFollowUp } from '@/services/ai-service';
import type { ChatMessage } from '@/services/ai-service';
import { recognizeText } from '@/services/ocr-service';
import { MathRenderer } from '@/components/math-renderer';

const statusLabels: Record<string, string> = {
  pending: '待复习',
  reviewed: '已复习',
  mastered: '已掌握',
};

const statusColors: Record<string, string> = {
  pending: Colors.light.danger,
  reviewed: Colors.light.warning,
  mastered: Colors.light.success,
};

export default function ProblemDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  const [problem, setProblem] = useState(getProblemById(id));
  const [viewerUri, setViewerUri] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const [editValues, setEditValues] = useState<Record<string, string>>({});
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState<{
    approach: string; mistake: string; knowledge: string;
  } | null>(null);
  const [chatMessages, setChatMessages] = useState<{ role: 'user' | 'assistant'; content: string }[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const subject = problem ? getSubjectById(problem.subject_id) : null;

  const handleDelete = () => {
    Alert.alert('确认删除', '删除后无法恢复', [
      { text: '取消', style: 'cancel' },
      {
        text: '删除',
        style: 'destructive',
        onPress: () => { deleteProblem(id); router.back(); },
      },
    ]);
  };

  const handleStatusChange = (status: 'pending' | 'reviewed' | 'mastered') => {
    updateProblem(id, { review_status: status });
    setProblem(getProblemById(id));
  };

  // Convert AI plain text to basic HTML for KaTeX rendering
  const formatForLatex = (text: string): string => {
    return text
      .split('\n\n').map((p) => `<p>${p.replace(/\n/g, '<br>')}</p>`).join('')
      .replace(/^\d+\.\s\*\*(.+?)\*\*/gm, '<li><strong>$1</strong></li>')
      .replace(/(<li>.*<\/li>)/s, '<ul>$1</ul>');
  };

  const startEditing = () => {
    setEditValues({
      problem_text: problem?.problem_text ?? '',
      chapter: problem?.chapter ?? '',
      source: problem?.source ?? '',
      error_reason: problem?.error_reason ?? '',
      notes: problem?.notes ?? '',
      difficulty: String(problem?.difficulty ?? 3),
    });
    setEditing(true);
  };

  const handleSaveEdit = () => {
    if (!problem) return;
    updateProblem(id, {
      problem_text: editValues.problem_text ?? '',
      chapter: editValues.chapter ?? '',
      source: editValues.source ?? '',
      error_reason: editValues.error_reason ?? '',
      notes: editValues.notes ?? '',
      difficulty: parseInt(editValues.difficulty ?? '3', 10) || 3,
    });
    setProblem(getProblemById(id));
    setEditing(false);
  };

  const handleMarkReviewed = () => {
    const updated = markReviewed(id);
    if (updated) {
      setProblem(updated);
      Alert.alert('打卡成功', `已复习 ${updated.review_count} 次，下次复习：${updated.next_review_date}`);
    }
  };

  const handleAiAnalysis = async () => {
    if (!problem) return;
    const key = await SecureStore.getItemAsync('ai_api_key');
    const model = (await SecureStore.getItemAsync('ai_model')) as 'claude' | 'openai' | 'deepseek' | null;
    if (!key) {
      Alert.alert('未配置', '请先前往「我的」→「AI 分析设置」配置 API Key');
      return;
    }

    let textToAnalyze = problem.problem_text ?? undefined;

    if (!textToAnalyze && problem.problem_photo) {
      Alert.alert('识别中', '正在识别图片中的文字...');
      try {
        textToAnalyze = await recognizeText(problem.problem_photo);
      } catch (e: any) {
        Alert.alert('识别失败', e?.message ?? '无法识别图片文字，请手动输入题目文字');
        return;
      }
    }

    setAiLoading(true);
    setAiResult(null);
    try {
      const result = await analyzeProblem({
        problemText: textToAnalyze,
        subjectName: subject?.name,
        chapter: problem.chapter ?? undefined,
        apiKey: key,
        model: model ?? 'deepseek',
      });
      setAiResult(result);
      // Store context for follow-up chat
      const fullResponse = `[解题思路]\n${result.approach}\n\n[错因分析]\n${result.mistake}\n\n[知识点]\n${result.knowledge}`;
      setChatMessages([
        { role: 'user' as const, content: `请分析这道${subject?.name ?? ''}错题` },
        { role: 'assistant' as const, content: fullResponse },
      ]);
    } catch (e: any) {
      Alert.alert('分析失败', e?.message ?? '未知错误');
    } finally {
      setAiLoading(false);
    }
  };

  const handleChatSend = async () => {
    if (!chatInput.trim()) return;
    const key = await SecureStore.getItemAsync('ai_api_key');
    const model = (await SecureStore.getItemAsync('ai_model')) as 'claude' | 'openai' | 'deepseek' | null;
    if (!key) return;

    const userMsg = chatInput.trim();
    const newMessages: ChatMessage[] = [
      ...chatMessages,
      { role: 'user' as const, content: userMsg },
    ];
    setChatMessages(newMessages);
    setChatInput('');
    setChatLoading(true);

    try {
      const reply = await chatFollowUp({ messages: newMessages, apiKey: key, model: model ?? 'deepseek' });
      setChatMessages([...newMessages, { role: 'assistant', content: reply }]);
    } catch (e: any) {
      Alert.alert('追问失败', e?.message ?? '未知错误');
    } finally {
      setChatLoading(false);
    }
  };

  if (!problem) {
    return (
      <ThemedView style={styles.centered}>
        <ThemedText themeColor="textSecondary">错题不存在或已被删除</ThemedText>
        <Pressable onPress={() => router.back()} style={styles.backText}>
          <ThemedText style={{ color: Colors.light.tint, marginTop: Spacing.three }}>返回</ThemedText>
        </Pressable>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.page}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Pressable onPress={() => setViewerUri(problem.problem_photo)}>
          <Image
            source={{ uri: problem.problem_photo }}
            style={styles.fullImage}
            contentFit="contain"
            transition={200}
          />
        </Pressable>

        <View style={styles.meta}>
          <View style={styles.metaHeader}>
            {subject && (
              <View style={[styles.subjectTag, { backgroundColor: subject.color }]}>
                <ThemedText type="small" style={{ color: '#fff', fontWeight: '600' }}>
                  {subject.name}
                </ThemedText>
              </View>
            )}
            <Pressable
              style={[styles.editBtn, editing && styles.editBtnActive]}
              onPress={editing ? handleSaveEdit : startEditing}
            >
              <ThemedText type="small" style={{ color: editing ? '#fff' : Colors.light.tint, fontWeight: '600' }}>
                {editing ? '保存' : '编辑'}
              </ThemedText>
            </Pressable>
          </View>

          {editing ? (
            <>
              <ThemedText type="smallBold" style={{ marginTop: Spacing.two }}>题目文字</ThemedText>
              <TextInput
                value={editValues.problem_text}
                onChangeText={(t) => setEditValues((p) => ({ ...p, problem_text: t }))}
                placeholder="题目文字"
                placeholderTextColor="#9CA3AF"
                style={[styles.editInput, styles.editTextarea]}
                multiline
                textAlignVertical="top"
              />
              <ThemedText type="smallBold" style={{ marginTop: Spacing.two }}>章节</ThemedText>
              <TextInput
                value={editValues.chapter}
                onChangeText={(t) => setEditValues((p) => ({ ...p, chapter: t }))}
                placeholder="章节"
                placeholderTextColor="#9CA3AF"
                style={styles.editInput}
              />
              <ThemedText type="smallBold" style={{ marginTop: Spacing.two }}>来源</ThemedText>
              <TextInput
                value={editValues.source}
                onChangeText={(t) => setEditValues((p) => ({ ...p, source: t }))}
                placeholder="来源（如：模拟卷一）"
                placeholderTextColor="#9CA3AF"
                style={styles.editInput}
              />
              <ThemedText type="smallBold" style={{ marginTop: Spacing.two }}>错误原因</ThemedText>
              <TextInput
                value={editValues.error_reason}
                onChangeText={(t) => setEditValues((p) => ({ ...p, error_reason: t }))}
                placeholder="错误原因"
                placeholderTextColor="#9CA3AF"
                style={styles.editInput}
              />
              <ThemedText type="smallBold" style={{ marginTop: Spacing.two }}>备注</ThemedText>
              <TextInput
                value={editValues.notes}
                onChangeText={(t) => setEditValues((p) => ({ ...p, notes: t }))}
                placeholder="备注"
                placeholderTextColor="#9CA3AF"
                style={[styles.editInput, styles.editTextarea]}
                multiline
                textAlignVertical="top"
              />
              <ThemedText type="smallBold" style={{ marginTop: Spacing.two }}>难度</ThemedText>
              <DifficultyStars
                value={parseInt(editValues.difficulty ?? '3', 10) || 3}
                size={28}
                onChange={(v) => setEditValues((p) => ({ ...p, difficulty: String(v) }))}
              />
            </>
          ) : (
            <>
              {problem.problem_text ? (
                <ThemedView type="backgroundElement" style={styles.textBlock}>
                  <ThemedText>{problem.problem_text}</ThemedText>
                </ThemedView>
              ) : null}

              <View style={styles.row}>
                <ThemedText type="small" themeColor="textSecondary">难度</ThemedText>
                <DifficultyStars value={problem.difficulty} size={16} />
              </View>

              {problem.chapter ? <InfoRow label="章节" value={problem.chapter} /> : null}
              {problem.source ? <InfoRow label="来源" value={problem.source} /> : null}
              {problem.error_reason ? <InfoRow label="错误原因" value={problem.error_reason} /> : null}
              {problem.notes ? <InfoRow label="备注" value={problem.notes} /> : null}
            </>
          )}

          <View style={styles.divider} />

          <View style={styles.row}>
            <ThemedText type="small" themeColor="textSecondary">复习状态</ThemedText>
            <View style={styles.statusRow}>
              {(['pending', 'reviewed', 'mastered'] as const).map((s) => (
                <Pressable key={s} onPress={() => handleStatusChange(s)}
                  style={[
                    styles.statusBtn,
                    { backgroundColor: problem.review_status === s ? statusColors[s] : 'transparent',
                      borderColor: statusColors[s] },
                  ]}>
                  <ThemedText type="small"
                    style={{ color: problem.review_status === s ? '#fff' : statusColors[s], fontSize: 12 }}>
                    {statusLabels[s]}
                  </ThemedText>
                </Pressable>
              ))}
            </View>
          </View>

          {problem.review_count > 0 ? (
            <>
              <InfoRow label="累计复习" value={`${problem.review_count} 次`} />
              {problem.last_review_date ? <InfoRow label="上次复习" value={problem.last_review_date} /> : null}
              {problem.next_review_date ? <InfoRow label="下次复习" value={problem.next_review_date} /> : null}
            </>
          ) : null}

          <ThemedText type="small" themeColor="textSecondary">
            录入时间：{problem.created_at?.slice(0, 16)}
          </ThemedText>

          <Pressable style={styles.reviewBtn} onPress={handleMarkReviewed}>
            <ThemedText style={styles.reviewBtnText}>标记已复习</ThemedText>
          </Pressable>

          <Pressable
            style={({ pressed }) => [styles.aiBtn, { opacity: pressed || aiLoading ? 0.7 : 1 }]}
            onPress={handleAiAnalysis}
            disabled={aiLoading}
          >
            <ThemedText style={styles.aiBtnText}>
              {aiLoading ? 'AI 分析中...' : 'AI 分析'}
            </ThemedText>
          </Pressable>

          {aiResult && (
            <View style={styles.aiResult}>
              <ThemedText type="subtitle" style={styles.aiTitle}>AI 分析结果</ThemedText>

              <View style={[styles.sectionCard, { borderLeftColor: '#6366F1' }]}>
                <ThemedText type="smallBold" style={styles.sectionLabel}>💡 解题思路</ThemedText>
                <MathRenderer content={formatForLatex(aiResult.approach)} />
              </View>

              <View style={[styles.sectionCard, { borderLeftColor: '#F59E0B' }]}>
                <ThemedText type="smallBold" style={styles.sectionLabel}>⚠️ 错因分析</ThemedText>
                <MathRenderer content={formatForLatex(aiResult.mistake)} />
              </View>

              <View style={[styles.sectionCard, { borderLeftColor: '#10B981' }]}>
                <ThemedText type="smallBold" style={styles.sectionLabel}>📚 知识点</ThemedText>
                <MathRenderer content={formatForLatex(aiResult.knowledge)} />
              </View>

              {/* Follow-up chat */}
              <View style={styles.chatDivider} />

              {chatMessages.filter((m) => m.role === 'user').length > 1 && chatMessages.slice(2).map((msg, i) => (
                <View key={i} style={msg.role === 'user' ? styles.chatBubbleUser : styles.chatBubbleAi}>
                  <ThemedText type="smallBold" style={{ color: msg.role === 'user' ? '#6366F1' : '#10B981', marginBottom: 2 }}>
                    {msg.role === 'user' ? '你' : 'AI'}
                  </ThemedText>
                  <MathRenderer content={formatForLatex(msg.content)} />
                </View>
              ))}

              <View style={styles.chatInputRow}>
                <TextInput
                  value={chatInput}
                  onChangeText={setChatInput}
                  placeholder="追问 AI...（如：这个知识点对应的公式是什么）"
                  placeholderTextColor="#9CA3AF"
                  style={styles.chatInput}
                  editable={!chatLoading}
                />
                <Pressable
                  style={[styles.chatSendBtn, { opacity: chatLoading || !chatInput.trim() ? 0.5 : 1 }]}
                  onPress={handleChatSend}
                  disabled={chatLoading || !chatInput.trim()}
                >
                  <ThemedText style={styles.chatSendText}>
                    {chatLoading ? '...' : '发送'}
                  </ThemedText>
                </Pressable>
              </View>
            </View>
          )}
        </View>

        {problem.solution_photo ? (
          <View style={styles.solutionSection}>
            <ThemedText type="smallBold" style={styles.sectionTitle}>解法</ThemedText>
            <Pressable onPress={() => setViewerUri(problem.solution_photo)}>
              <Image source={{ uri: problem.solution_photo }} style={styles.solutionImage}
                contentFit="contain" transition={200} />
            </Pressable>
          </View>
        ) : null}

        <Pressable style={styles.deleteBtn} onPress={handleDelete}>
          <ThemedText type="small" style={{ color: Colors.light.danger }}>删除此错题</ThemedText>
        </Pressable>
      </ScrollView>

      {viewerUri && (
        <ImageViewer uri={viewerUri} onClose={() => setViewerUri(null)} />
      )}
    </ThemedView>
  );
}

function ImageViewer({ uri, onClose }: { uri: string; onClose: () => void }) {
  return (
    <View style={viewerStyles.overlay}>
      <Pressable style={viewerStyles.closeBtn} onPress={onClose}>
        <ThemedText style={{ color: '#fff', fontSize: 28 }}>✕</ThemedText>
      </Pressable>
      <ScrollView
        style={viewerStyles.scroll}
        contentContainerStyle={viewerStyles.scrollContent}
        maximumZoomScale={5}
        minimumZoomScale={1}
        bouncesZoom={true}
      >
        <Image source={{ uri }} style={viewerStyles.image} contentFit="contain" />
      </ScrollView>
    </View>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={infoStyles.row}>
      <ThemedText type="small" themeColor="textSecondary">{label}</ThemedText>
      <ThemedText type="small">{value}</ThemedText>
    </View>
  );
}

const infoStyles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: Spacing.half },
});

const viewerStyles = StyleSheet.create({
  overlay: {
    position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: '#000', zIndex: 999,
  },
  scroll: { flex: 1 },
  scrollContent: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  image: { width: '100%', height: '100%' },
  closeBtn: {
    position: 'absolute', top: 50, right: 20, zIndex: 1000,
    width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.15)',
    justifyContent: 'center', alignItems: 'center',
  },
});

const styles = StyleSheet.create({
  page: { flex: 1 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: Spacing.five },
  backText: { padding: Spacing.two },
  scroll: { paddingBottom: Spacing.six },
  fullImage: { width: '100%', aspectRatio: 4 / 3, backgroundColor: '#F0F1F3' },
  solutionImage: { width: '100%', aspectRatio: 4 / 3, backgroundColor: '#F0F1F3', borderRadius: Radius.md },
  meta: { padding: Spacing.three, gap: Spacing.two },
  subjectTag: { alignSelf: 'flex-start', paddingHorizontal: Spacing.three, paddingVertical: Spacing.one, borderRadius: Radius.sm },
  textBlock: { borderRadius: Radius.md, padding: Spacing.three },
  divider: { height: 1, backgroundColor: '#E5E7EB', marginVertical: Spacing.one },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  statusRow: { flexDirection: 'row', gap: Spacing.two },
  statusBtn: { paddingHorizontal: Spacing.two, paddingVertical: 3, borderRadius: 10, borderWidth: 1.5 },
  reviewBtn: {
    marginTop: Spacing.two, backgroundColor: Colors.light.success,
    borderRadius: Radius.md, paddingVertical: Spacing.two + 2, alignItems: 'center',
  },
  reviewBtnText: { color: '#ffffff', fontSize: 16, fontWeight: '600' },
  solutionSection: { paddingHorizontal: Spacing.three, marginTop: Spacing.three },
  sectionTitle: { marginBottom: Spacing.two },
  deleteBtn: { alignItems: 'center', paddingVertical: Spacing.four, marginTop: Spacing.four },
  aiBtn: {
    marginTop: Spacing.two,
    backgroundColor: '#6366F1',
    borderRadius: Radius.md,
    paddingVertical: Spacing.two + 2,
    alignItems: 'center',
  },
  aiBtnText: { color: '#ffffff', fontSize: 16, fontWeight: '600' },
  aiTitle: { marginBottom: Spacing.two },
  aiResult: {
    marginTop: Spacing.three,
    backgroundColor: '#F8FAFC',
    borderRadius: Radius.md,
    padding: Spacing.four,
    gap: Spacing.three,
  },
  sectionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: Radius.md,
    padding: Spacing.three,
    borderLeftWidth: 3,
    gap: Spacing.one,
  },
  sectionLabel: { marginBottom: Spacing.one },
  chatDivider: {
    height: 1,
    backgroundColor: '#E5E7EB',
    marginVertical: Spacing.two,
  },
  chatBubbleUser: {
    backgroundColor: '#EEF2FF',
    borderRadius: Radius.md,
    padding: Spacing.two,
    marginBottom: Spacing.two,
  },
  chatBubbleAi: {
    backgroundColor: '#ECFDF5',
    borderRadius: Radius.md,
    padding: Spacing.two,
    marginBottom: Spacing.two,
  },
  chatInputRow: {
    flexDirection: 'row',
    gap: Spacing.two,
    alignItems: 'center',
    marginTop: Spacing.one,
  },
  chatInput: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    fontSize: 14,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  chatSendBtn: {
    backgroundColor: '#6366F1',
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.two,
  },
  chatSendText: { color: '#FFFFFF', fontWeight: '600', fontSize: 14 },
  metaHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  editBtn: {
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.one + 2,
    borderRadius: Radius.md,
    borderWidth: 1.5,
    borderColor: Colors.light.tint,
  },
  editBtnActive: {
    backgroundColor: Colors.light.tint,
  },
  editInput: {
    backgroundColor: '#FFFFFF',
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    fontSize: 14,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    color: '#1a1a1a',
  },
  editTextarea: {
    minHeight: 60,
  },
});

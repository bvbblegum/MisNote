import { useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Pressable,
  Alert,
  View,
  TextInput,
} from 'react-native';
import { launchCameraAsync, launchImageLibraryAsync } from 'expo-image-picker';
import { Image } from 'expo-image';
import { SymbolView } from 'expo-symbols';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { DifficultyStars } from '@/components/difficulty-stars';
import { Spacing } from '@/constants/theme';
import { useSubjects } from '@/hooks/use-subjects';
import { saveProblem } from '@/services/problem-service';
import { useTheme } from '@/hooks/use-theme';
import { recognizeText, isOcrAvailable } from '@/services/ocr-service';

export default function AddScreen() {
  const theme = useTheme();
  const subjects = useSubjects();

  const [problemPhoto, setProblemPhoto] = useState<string | null>(null);
  const [problemText, setProblemText] = useState('');
  const [solutionPhoto, setSolutionPhoto] = useState<string | null>(null);
  const [subjectId, setSubjectId] = useState(subjects[0]?.id ?? '');
  const [difficulty, setDifficulty] = useState(3);
  const [source, setSource] = useState('');
  const [errorReason, setErrorReason] = useState('');
  const [chapter, setChapter] = useState('');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [ocrResult, setOcrResult] = useState<string | null>(null);
  const [ocrLoading, setOcrLoading] = useState(false);

  const takePhoto = async (setter: (uri: string) => void) => {
    const result = await launchCameraAsync({
      allowsEditing: true,
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) {
      setter(result.assets[0].uri);
    }
  };

  const pickFromLibrary = async (setter: (uri: string) => void) => {
    const result = await launchImageLibraryAsync({
      allowsEditing: true,
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) {
      setter(result.assets[0].uri);
    }
  };

  const resetForm = () => {
    setProblemPhoto(null);
    setProblemText('');
    setSolutionPhoto(null);
    setSubjectId(subjects[0]?.id ?? '');
    setDifficulty(3);
    setSource('');
    setErrorReason('');
    setChapter('');
    setNotes('');
  };

  const handleSave = async () => {
    if (!problemPhoto) {
      Alert.alert('提示', '请先拍摄题目照片');
      return;
    }
    if (!subjectId) {
      Alert.alert('提示', '请选择科目');
      return;
    }
    setSaving(true);
    try {
      await saveProblem({
        subject_id: subjectId,
        problem_photo_uri: problemPhoto,
        problem_text: problemText || undefined,
        solution_photo_uri: solutionPhoto,
        source: source || undefined,
        error_reason: errorReason || undefined,
        difficulty,
        chapter: chapter || undefined,
        notes: notes || undefined,
      });
      resetForm();
      Alert.alert('保存成功', '可以继续录入下一道错题', [{ text: '好的' }]);
    } catch (e) {
      const message = e instanceof Error ? e.message : '保存失败';
      Alert.alert('错误', message);
    } finally {
      setSaving(false);
    }
  };

  type InputSetter = React.Dispatch<React.SetStateAction<string>>;
  const renderField = (
    label: string,
    value: string,
    onChange: InputSetter,
    placeholder: string,
    multiline = false
  ) => (
    <ThemedView style={styles.field}>
      <ThemedText type="smallBold" themeColor="textSecondary" style={styles.fieldLabel}>
        {label}
      </ThemedText>
      <ThemedView type="backgroundElement" style={styles.inputWrapper}>
        <TextInput
          value={value}
          onChangeText={onChange}
          placeholder={placeholder}
          placeholderTextColor={theme.textSecondary}
          style={[
            styles.textInput,
            { color: theme.text },
            multiline && { minHeight: 80, textAlignVertical: 'top' },
          ]}
          multiline={multiline}
          textAlignVertical={multiline ? 'top' : 'center'}
        />
      </ThemedView>
    </ThemedView>
  );

  const handleOcr = async () => {
    if (!problemPhoto) return;
    setOcrLoading(true);
    setOcrResult(null);
    try {
      const text = await recognizeText(problemPhoto);
      setOcrResult(text);
    } catch (e: any) {
      Alert.alert('识别失败', e?.message ?? '未知错误');
    } finally {
      setOcrLoading(false);
    }
  };

  const handleAdoptOcr = () => {
    if (ocrResult) {
      setProblemText(ocrResult);
      setOcrResult(null);
    }
  };

  return (
    <ThemedView style={styles.page}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <ThemedText type="subtitle" style={styles.pageTitle}>
          录入错题
        </ThemedText>

        <ThemedView style={styles.photoSection}>
          <ThemedText type="smallBold" themeColor="textSecondary">
            题目照片（必填）
          </ThemedText>
          <PhotoInput
            uri={problemPhoto}
            onCamera={() => takePhoto(setProblemPhoto)}
            onLibrary={() => pickFromLibrary(setProblemPhoto)}
          />
        </ThemedView>

        <ThemedView style={styles.photoSection}>
          <ThemedText type="smallBold" themeColor="textSecondary">
            解法照片（选填）
          </ThemedText>
          <PhotoInput
            uri={solutionPhoto}
            onCamera={() => takePhoto(setSolutionPhoto)}
            onLibrary={() => pickFromLibrary(setSolutionPhoto)}
          />
        </ThemedView>

        {problemPhoto && (
          <Pressable
            style={({ pressed }) => [styles.ocrBtn, { opacity: pressed || ocrLoading ? 0.6 : 1 }]}
            onPress={handleOcr}
            disabled={ocrLoading}
          >
            <ThemedText type="small" style={{ color: '#fff', fontWeight: '600' }}>
              {ocrLoading ? '识别中...' : '🔍 识别图片文字'}
            </ThemedText>
          </Pressable>
        )}

        {ocrResult && (
          <ThemedView type="backgroundElement" style={styles.ocrResult}>
            <ThemedText type="smallBold" style={{ marginBottom: Spacing.one }}>识别结果</ThemedText>
            <ThemedText type="small" numberOfLines={6}>{ocrResult}</ThemedText>
            <View style={{ flexDirection: 'row', gap: Spacing.two, marginTop: Spacing.two }}>
              <Pressable style={styles.adoptBtn} onPress={handleAdoptOcr}>
                <ThemedText type="small" style={{ color: '#fff', fontWeight: '600' }}>采纳</ThemedText>
              </Pressable>
              <Pressable onPress={() => setOcrResult(null)} style={styles.discardBtn}>
                <ThemedText type="small" themeColor="textSecondary">放弃</ThemedText>
              </Pressable>
            </View>
          </ThemedView>
        )}

        {renderField('题目文本（选填）', problemText, setProblemText, '手动输入题目内容...', true)}

        <ThemedView style={styles.field}>
          <ThemedText type="smallBold" themeColor="textSecondary" style={styles.fieldLabel}>
            科目
          </ThemedText>
          <View style={styles.subjectRow}>
            {subjects.map((s) => (
              <Pressable
                key={s.id}
                onPress={() => setSubjectId(s.id)}
                style={[
                  styles.subjectChip,
                  {
                    backgroundColor:
                      subjectId === s.id ? s.color : 'transparent',
                    borderColor: s.color,
                  },
                ]}
              >
                <ThemedText
                  type="small"
                  style={{ color: subjectId === s.id ? '#ffffff' : s.color }}
                >
                  {s.name}
                </ThemedText>
              </Pressable>
            ))}
          </View>
        </ThemedView>

        <ThemedView style={styles.field}>
          <ThemedText type="smallBold" themeColor="textSecondary" style={styles.fieldLabel}>
            难度
          </ThemedText>
          <DifficultyStars value={difficulty} onChange={setDifficulty} size={28} />
        </ThemedView>

        {renderField('来源', source, setSource, '例如：模拟卷、课后习题')}
        {renderField('错误原因', errorReason, setErrorReason, '例如：粗心、知识点遗漏')}
        {renderField('章节 / 知识点', chapter, setChapter, '例如：三角函数')}
        {renderField('备注', notes, setNotes, '补充说明...', true)}

        <Pressable
          style={({ pressed }) => [
            styles.saveBtn,
            { backgroundColor: theme.text, opacity: saving || pressed ? 0.7 : 1 },
          ]}
          onPress={handleSave}
          disabled={saving}
        >
          <ThemedText style={styles.saveText}>
            {saving ? '保存中...' : '保存错题'}
          </ThemedText>
        </Pressable>
      </ScrollView>
    </ThemedView>
  );
}

function PhotoInput({
  uri,
  onCamera,
  onLibrary,
}: {
  uri: string | null;
  onCamera: () => void;
  onLibrary: () => void;
}) {
  const theme = useTheme();

  return (
    <ThemedView type="backgroundElement" style={photoStyles.container}>
      {uri ? (
        <Pressable onPress={onCamera}>
          <Image source={{ uri }} style={photoStyles.image} contentFit="cover" />
        </Pressable>
      ) : (
        <Pressable style={photoStyles.placeholder} onPress={onCamera}>
          <SymbolView
            name={{ ios: 'camera', android: 'photo_camera', web: 'camera' }}
            size={32}
            weight="regular"
            tintColor={theme.textSecondary}
          />
          <ThemedText themeColor="textSecondary" type="small">
            点击拍照
          </ThemedText>
        </Pressable>
      )}
      <View style={photoStyles.actions}>
        <Pressable style={photoStyles.actionBtn} onPress={onCamera}>
          <ThemedText type="small" style={{ color: '#3c87f7' }}>
            📷 拍照
          </ThemedText>
        </Pressable>
        <Pressable style={photoStyles.actionBtn} onPress={onLibrary}>
          <ThemedText type="small" style={{ color: '#3c87f7' }}>
            🖼️ 相册
          </ThemedText>
        </Pressable>
        {uri ? (
          <Pressable style={photoStyles.actionBtn} onPress={onCamera}>
            <ThemedText type="small" style={{ color: '#E85D75' }}>
              ✕ 重拍
            </ThemedText>
          </Pressable>
        ) : null}
      </View>
    </ThemedView>
  );
}

const photoStyles = StyleSheet.create({
  container: {
    borderRadius: 12,
    overflow: 'hidden',
    marginTop: Spacing.two,
  },
  placeholder: {
    height: 160,
    justifyContent: 'center',
    alignItems: 'center',
    gap: Spacing.two,
  },
  image: {
    width: '100%',
    height: 240,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: Spacing.four,
    paddingVertical: Spacing.two,
  },
  actionBtn: {
    padding: Spacing.one,
  },
});

const styles = StyleSheet.create({
  page: {
    flex: 1,
  },
  scroll: {
    padding: Spacing.three,
    paddingBottom: Spacing.six + 40,
  },
  pageTitle: {
    marginBottom: Spacing.four,
  },
  photoSection: {
    marginBottom: Spacing.four,
  },
  field: {
    marginBottom: Spacing.four,
  },
  fieldLabel: {
    marginBottom: Spacing.two,
  },
  inputWrapper: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  inputArea: {
    borderRadius: 12,
    overflow: 'hidden',
    minHeight: 80,
  },
  textInputPressable: {
    flex: 1,
  },
  textInput: {
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two + 2,
    fontSize: 16,
  },
  textArea: {
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two + 2,
    fontSize: 16,
    minHeight: 80,
  },
  placeholder: {
    opacity: undefined,
  },
  subjectRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  subjectChip: {
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.one + 4,
    borderRadius: 20,
    borderWidth: 1.5,
  },
  saveBtn: {
    marginTop: Spacing.four,
    borderRadius: 12,
    paddingVertical: Spacing.three,
    alignItems: 'center',
  },
  saveText: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '600',
  },
  ocrBtn: {
    backgroundColor: '#6366F1',
    borderRadius: 12,
    paddingVertical: Spacing.two + 2,
    alignItems: 'center',
    marginBottom: Spacing.three,
  },
  ocrResult: {
    borderRadius: 12,
    padding: Spacing.three,
    marginBottom: Spacing.three,
  },
  adoptBtn: {
    backgroundColor: '#52B788',
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.one + 2,
    borderRadius: 8,
  },
  discardBtn: {
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.one + 2,
  },
});

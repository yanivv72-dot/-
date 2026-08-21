import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  Slider,
  Modal,
  Alert,
  SafeAreaView,
  StatusBar,
  I18nManager,
} from 'react-native';
import * as Speech from 'expo-speech';
import AsyncStorage from '@react-native-async-storage/async-storage';

// מבנה הנתונים ללימוד - קל להוסיף כאן עוד קטעים בעתיד
interface GemaraSegment {
  id: string;
  gemara: string;
  literal: string;
  conceptual: string;
}

const PAGE_DATA: GemaraSegment[] = [
  {
    id: '1',
    gemara: 'מֵאֵימָתַי קוֹרִין אֶת שְׁמַע בְּעַרְבִין?',
    literal: 'מאימתי = מאיזה זמן | קורין = קוראים | את שמע = את קריאת שמע | בערבין = בערב/בלילה.',
    conceptual: 'המשנה פותחת בשאלה המרכזית: מהו הזמן המוקדם ביותר שבו חלה חובת קריאת שמע של ערבית?',
  },
  {
    id: '2',
    gemara: 'מִשָּׁעָה שֶׁהַכֹּהֲנִים נִכְנָסִים לֶאֱכֹל בִּתְרוּמָתָן.',
    literal: 'משעה = מהזמן | שהכהנים = שהכהנים שטבלו | נכנסים לאכול = רשאים לאכול | בתרומתן = בתרומה שלהם.',
    conceptual: 'תשובת המשנה נקבעת לפי זמן אכילת תרומה של כהנים שהיו טמאים וטבלו, והמתינו לצאת הכוכבים כדי להטהר לגמרי.',
  },
  {
    id: '3',
    gemara: 'עַד סוֹף הָאַשְׁמוּרָה הָרִאשׁוֹנָה, דִּבְרֵי רַבִּי אֱלִיעֶזֶר.',
    literal: 'עד סוף = עד סיומה של | האשמורה הראשונה = שליש הלילה הראשון | דברי רבי אליעזר = זו דעתו של ר׳ אליעזר.',
    conceptual: 'רבי אליעזר סובר שזמן קריאת שמע בלילה מצומצם בלבד ומסתיים בתום השליש הראשון של הלילה.',
  },
];

export default function App() {
  const [mode, setMode] = useState<'gemara' | 'full'>('full');
  const [fontSize, setFontSize] = useState<number>(20);
  const [theme, setTheme] = useState<'day' | 'night' | 'sepia'>('day');
  
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [activeSegmentIndex, setActiveSegmentIndex] = useState<number | null>(null);

  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  const [isSaved, setIsSaved] = useState<boolean>(false);

  useEffect(() => {
    loadSavedBookmark();
  }, []);

  const loadSavedBookmark = async () => {
    try {
      const saved = await AsyncStorage.getItem('@talmud_bookmark');
      if (saved) setIsSaved(true);
    } catch (e) {
      console.error('שגיאה שטעינת סימנייה:', e);
    }
  };

  const handleSaveBookmark = async () => {
    try {
      await AsyncStorage.setItem('@talmud_bookmark', JSON.stringify({ masechet: 'ברכות', page: 'ב', amud: 'א' }));
      setIsSaved(!isSaved);
      Alert.alert(isSaved ? 'הסימנייה הוסרה' : 'נשמר', isSaved ? 'המיקום נמחק' : 'מיקום הלימוד נשמר בהצלחה');
    } catch (e) {
      console.error('שגיאה בשמירה:', e);
    }
  };

  const startFullPageSpeech = async () => {
    Speech.stop();
    setIsPlaying(true);

    for (let i = 0; i < PAGE_DATA.length; i++) {
      setActiveSegmentIndex(i);
      const item = PAGE_DATA[i];

      await speakText(item.gemara);

      if (mode === 'full') {
        await speakText(item.literal);
        await speakText(item.conceptual);
      }
    }

    setIsPlaying(false);
    setActiveSegmentIndex(null);
  };

  const speakText = (text: string): Promise<void> => {
    return new Promise((resolve) => {
      Speech.speak(text, {
        language: 'he-IL',
        rate: 0.85,
        onDone: () => resolve(),
        onError: () => resolve(),
      });
    });
  };

  const stopSpeech = () => {
    Speech.stop();
    setIsPlaying(false);
    setActiveSegmentIndex(null);
  };

  const themeStyles = {
    day: { bg: '#FAFAFB', text: '#111111', cardBg: '#FFFFFF' },
    night: { bg: '#121212', text: '#E0E0E0', cardBg: '#1E1E1E' },
    sepia: { bg: '#FBF0D9', text: '#3E3120', cardBg: '#F5E6C8' },
  }[theme];

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: themeStyles.bg }]}>
      <StatusBar barStyle={theme === 'night' ? 'light-content' : 'dark-content'} />

      {/* סרגל כלים עליון */}
      <View style={[styles.topBar, { backgroundColor: themeStyles.cardBg }]}>
        <View style={styles.toggleContainer}>
          <TouchableOpacity
            style={[styles.toggleButton, mode === 'gemara' && styles.toggleActive]}
            onPress={() => setMode('gemara')}
          >
            <Text style={[styles.toggleText, mode === 'gemara' && styles.toggleTextActive]}>גמרא בלבד</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.toggleButton, mode === 'full' && styles.toggleActive]}
            onPress={() => setMode('full')}
          >
            <Text style={[styles.toggleText, mode === 'full' && styles.toggleTextActive]}>גמרא מפורשת</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.actionsContainer}>
          <TouchableOpacity onPress={handleSaveBookmark} style={styles.iconBtn}>
            <Text style={styles.iconText}>{isSaved ? '🔖' : '📑'}</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={isPlaying ? stopSpeech : startFullPageSpeech} style={styles.iconBtn}>
            <Text style={styles.iconText}>{isPlaying ? '⏹️' : '🔊'}</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setIsSettingsOpen(true)} style={styles.iconBtn}>
            <Text style={styles.iconText}>⚙️</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* תוכן הלימוד */}
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={[styles.pageTitle, { color: themeStyles.text }]}>מסכת ברכות | דף ב' ע"א</Text>

        {PAGE_DATA.map((item, index) => {
          const isActive = activeSegmentIndex === index;
          return (
            <View key={item.id} style={[styles.segmentContainer, isActive && styles.activeSegment]}>
              <Text style={[styles.gemaraText, { fontSize: fontSize * 1.25, color: themeStyles.text }]}>
                {item.gemara}
              </Text>

              {mode === 'full' && (
                <View style={styles.explanationsContainer}>
                  <View style={styles.literalCard}>
                    <Text style={[styles.explanationText, { fontSize }]}>{item.literal}</Text>
                  </View>
                  <View style={styles.conceptualCard}>
                    <Text style={[styles.explanationText, { fontSize }]}>{item.conceptual}</Text>
                  </View>
                </View>
              )}
            </View>
          );
        })}
      </ScrollView>

      {/* חלון קופץ להגדרות */}
      <Modal visible={isSettingsOpen} animationType="slide" transparent={true}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: themeStyles.cardBg }]}>
            <Text style={[styles.modalTitle, { color: themeStyles.text }]}>הגדרות תצוגה</Text>

            <Text style={[styles.settingLabel, { color: themeStyles.text }]}>גודל גופן: {fontSize}</Text>
            <Slider
              minimumValue={14}
              maximumValue={32}
              step={1}
              value={fontSize}
              onValueChange={setFontSize}
            />

            <Text style={[styles.settingLabel, { color: themeStyles.text }]}>ערכת נושא:</Text>
            <View style={styles.themeRow}>
              <TouchableOpacity style={[styles.themeBtn, { backgroundColor: '#FAFAFB' }]} onPress={() => setTheme('day')}>
                <Text style={{ color: '#000' }}>יום</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.themeBtn, { backgroundColor: '#121212' }]} onPress={() => setTheme('night')}>
                <Text style={{ color: '#FFF' }}>לילה</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.themeBtn, { backgroundColor: '#FBF0D9' }]} onPress={() => setTheme('sepia')}>
                <Text style={{ color: '#3E3120' }}>ספיה</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity style={styles.closeModalBtn} onPress={() => setIsSettingsOpen(false)}>
              <Text style={styles.closeModalBtnText}>סגור</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  topBar: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  toggleContainer: { flexDirection: 'row-reverse', backgroundColor: '#EAEAEA', borderRadius: 8, padding: 2 },
  toggleButton: { paddingVertical: 6, paddingHorizontal: 12, borderRadius: 6 },
  toggleActive: { backgroundColor: '#FFFFFF' },
  toggleText: { fontSize: 13, color: '#666' },
  toggleTextActive: { fontWeight: 'bold', color: '#000' },
  actionsContainer: { flexDirection: 'row', alignItems: 'center' },
  iconBtn: { padding: 6, marginLeft: 8 },
  iconText: { fontSize: 20 },
  scrollContent: { padding: 16 },
  pageTitle: { fontSize: 18, fontWeight: 'bold', textAlign: 'center', marginBottom: 16 },
  segmentContainer: { marginBottom: 20, padding: 8, borderRadius: 8 },
  activeSegment: { backgroundColor: 'rgba(0, 122, 255, 0.12)' },
  gemaraText: { fontWeight: 'bold', textAlign: 'right', lineHeight: 32, marginBottom: 8 },
  explanationsContainer: { marginTop: 4 },
  literalCard: { backgroundColor: '#556B2F', borderRadius: 8, padding: 12, marginBottom: 8 },
  conceptualCard: { backgroundColor: '#D4AF37', borderRadius: 8, padding: 12, marginBottom: 8 },
  explanationText: { color: '#FFFFFF', textAlign: 'right', lineHeight: 24 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
  modalContent: { width: '85%', padding: 20, borderRadius: 12 },
  modalTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 16, textAlign: 'center' },
  settingLabel: { fontSize: 14, marginTop: 12, marginBottom: 6, textAlign: 'right' },
  themeRow: { flexDirection: 'row-reverse', justifyContent: 'space-between', marginTop: 8 },
  themeBtn: { flex: 1, padding: 10, borderRadius: 6, alignItems: 'center', marginHorizontal: 4, borderWidth: 1, borderColor: '#CCC' },
  closeModalBtn: { marginTop: 20, backgroundColor: '#007AFF', padding: 10, borderRadius: 6, alignItems: 'center' },
  closeModalBtnText: { color: '#FFF', fontWeight: 'bold' },
});

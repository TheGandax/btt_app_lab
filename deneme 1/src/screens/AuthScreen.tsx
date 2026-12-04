import React, { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { GlassBackground } from '../components/GlassBackground';
import { GlassCard } from '../components/GlassCard';
import { useAuth } from '../context/AuthContext';
import { isSupabaseConfigured } from '../lib/supabase';
import { glassTheme } from '../theme/glass';

type AuthMode = 'signIn' | 'signUp';

export function AuthScreen() {
  const { signIn, signUp } = useAuth();
  const [mode, setMode] = useState<AuthMode>('signIn');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);

  const switchMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setErrorMessage(null);
    setInfoMessage(null);
  };

  const handleSubmit = async () => {
    setErrorMessage(null);
    setInfoMessage(null);

    if (!email.trim() || !password) {
      setErrorMessage('Lütfen e-posta ve şifre alanlarını doldur.');
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'signIn') {
        const result = await signIn(email, password);
        if (result.error) {
          setErrorMessage(result.error);
        }
      } else {
        const result = await signUp(username, email, password);
        if (result.error) {
          setErrorMessage(result.error);
        } else if (result.needsEmailVerification) {
          setInfoMessage(
            'Kayıt başarılı! E-posta adresine doğrulama bağlantısı gönderdik. E-postanı onayladıktan sonra giriş yapabilirsin.'
          );
          setMode('signIn');
          setPassword('');
        }
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <GlassBackground>
      <SafeAreaView style={styles.safeArea}>
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.header}>
              <View style={styles.logoBadge}>
                <Ionicons
                  name="hardware-chip-outline"
                  size={28}
                  color={glassTheme.colors.oledText}
                />
              </View>
              <Text style={styles.title}>LIQUID FOCUS</Text>
              <Text style={styles.subtitle}>
                Çalışmalarını kaydet, rütbeni yükselt ve Haftanın Top 10’una gir.
              </Text>
            </View>

            {!isSupabaseConfigured && (
              <GlassCard
                style={styles.noticeCard}
                contentStyle={styles.noticeContent}
                variant="subtle"
              >
                <Ionicons
                  name="warning-outline"
                  size={18}
                  color={glassTheme.colors.danger}
                />
                <Text style={styles.noticeText}>
                  Supabase bağlantısı için kök dizine .env dosyası ekleyip
                  EXPO_PUBLIC_SUPABASE_URL ve EXPO_PUBLIC_SUPABASE_ANON_KEY
                  değerlerini tanımla.
                </Text>
              </GlassCard>
            )}

            <GlassCard
              style={styles.formCard}
              contentStyle={styles.formContent}
              variant="default"
            >
              <View style={styles.modeSwitch}>
                <Pressable
                  onPress={() => switchMode('signIn')}
                  style={[
                    styles.modeButton,
                    mode === 'signIn' && styles.modeButtonActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.modeText,
                      mode === 'signIn' && styles.modeTextActive,
                    ]}
                  >
                    Giriş Yap
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => switchMode('signUp')}
                  style={[
                    styles.modeButton,
                    mode === 'signUp' && styles.modeButtonActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.modeText,
                      mode === 'signUp' && styles.modeTextActive,
                    ]}
                  >
                    Kayıt Ol
                  </Text>
                </Pressable>
              </View>

              {mode === 'signUp' && (
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Kullanıcı Adı</Text>
                  <TextInput
                    value={username}
                    onChangeText={setUsername}
                    placeholder="Örn. nazif_study"
                    placeholderTextColor={glassTheme.colors.textMuted}
                    autoCapitalize="none"
                    autoCorrect={false}
                    style={styles.input}
                  />
                </View>
              )}

              <View style={styles.inputGroup}>
                <Text style={styles.label}>E-posta</Text>
                <TextInput
                  value={email}
                  onChangeText={setEmail}
                  placeholder="ornek@mail.com"
                  placeholderTextColor={glassTheme.colors.textMuted}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  style={styles.input}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Şifre</Text>
                <TextInput
                  value={password}
                  onChangeText={setPassword}
                  placeholder="En az 6 karakter"
                  placeholderTextColor={glassTheme.colors.textMuted}
                  secureTextEntry
                  autoCapitalize="none"
                  style={styles.input}
                />
              </View>

              {errorMessage && (
                <View style={styles.errorBox}>
                  <Ionicons
                    name="alert-circle-outline"
                    size={18}
                    color={glassTheme.colors.danger}
                  />
                  <Text style={styles.errorText}>{errorMessage}</Text>
                </View>
              )}

              {infoMessage && (
                <View style={styles.infoBox}>
                  <Ionicons
                    name="mail-unread-outline"
                    size={18}
                    color={glassTheme.colors.success}
                  />
                  <Text style={styles.infoText}>{infoMessage}</Text>
                </View>
              )}

              <Pressable
                onPress={handleSubmit}
                disabled={submitting}
                style={({ pressed }) => [
                  styles.submitButton,
                  pressed && !submitting && styles.pressed,
                  submitting && styles.disabled,
                ]}
              >
                {submitting ? (
                  <ActivityIndicator color={glassTheme.colors.oledText} />
                ) : (
                  <Text style={styles.submitText}>
                    {mode === 'signIn' ? 'GİRİŞ YAP' : 'KAYIT OL'}
                  </Text>
                )}
              </Pressable>
            </GlassCard>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </GlassBackground>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: glassTheme.spacing.lg,
    paddingVertical: glassTheme.spacing.xl,
  },
  header: {
    alignItems: 'center',
    marginBottom: glassTheme.spacing.lg,
  },
  logoBadge: {
    width: 60,
    height: 60,
    borderRadius: glassTheme.radii.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: glassTheme.colors.oledSurface,
    borderWidth: 1.5,
    borderColor: glassTheme.colors.glassBorder,
    marginBottom: glassTheme.spacing.sm,
  },
  title: {
    fontFamily: glassTheme.fonts.mono,
    fontSize: 26,
    fontWeight: '700',
    color: glassTheme.colors.textPrimary,
    letterSpacing: 1.5,
  },
  subtitle: {
    fontFamily: glassTheme.fonts.mono,
    marginTop: 6,
    fontSize: 12,
    lineHeight: 18,
    color: glassTheme.colors.textSecondary,
    textAlign: 'center',
    maxWidth: 300,
  },
  noticeCard: {
    marginBottom: glassTheme.spacing.md,
  },
  noticeContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: glassTheme.spacing.sm,
  },
  noticeText: {
    flex: 1,
    fontFamily: glassTheme.fonts.mono,
    fontSize: 12,
    lineHeight: 17,
    color: glassTheme.colors.textSecondary,
  },
  formCard: {
    width: '100%',
  },
  formContent: {
    padding: glassTheme.spacing.lg,
    gap: 14,
  },
  modeSwitch: {
    flexDirection: 'row',
    backgroundColor: glassTheme.colors.glassSurfaceSubtle,
    borderRadius: glassTheme.radii.sm,
    padding: 3,
    borderWidth: 1.5,
    borderColor: glassTheme.colors.glassBorder,
    marginBottom: 4,
  },
  modeButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 4,
    alignItems: 'center',
  },
  modeButtonActive: {
    backgroundColor: glassTheme.colors.oledSurface,
  },
  modeText: {
    fontFamily: glassTheme.fonts.mono,
    fontSize: 13,
    fontWeight: '700',
    color: glassTheme.colors.textSecondary,
  },
  modeTextActive: {
    color: glassTheme.colors.oledText,
  },
  inputGroup: {
    gap: 6,
  },
  label: {
    fontFamily: glassTheme.fonts.mono,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.5,
    color: glassTheme.colors.textPrimary,
  },
  input: {
    fontFamily: glassTheme.fonts.mono,
    backgroundColor: 'rgba(24, 30, 22, 0.06)',
    borderWidth: 1.5,
    borderColor: glassTheme.colors.glassBorder,
    borderRadius: glassTheme.radii.sm,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    color: glassTheme.colors.textPrimary,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    borderRadius: glassTheme.radii.sm,
    backgroundColor: glassTheme.colors.dangerSurface,
    borderWidth: 1.5,
    borderColor: glassTheme.colors.dangerBorder,
  },
  errorText: {
    flex: 1,
    fontFamily: glassTheme.fonts.mono,
    fontSize: 12,
    color: glassTheme.colors.danger,
  },
  infoBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    borderRadius: glassTheme.radii.sm,
    backgroundColor: glassTheme.colors.successSurface,
    borderWidth: 1.5,
    borderColor: glassTheme.colors.successBorder,
  },
  infoText: {
    flex: 1,
    fontFamily: glassTheme.fonts.mono,
    fontSize: 12,
    lineHeight: 18,
    color: glassTheme.colors.textPrimary,
  },
  submitButton: {
    marginTop: 4,
    backgroundColor: glassTheme.colors.oledSurface,
    borderWidth: 1.5,
    borderColor: glassTheme.colors.glassBorder,
    borderRadius: glassTheme.radii.sm,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitText: {
    fontFamily: glassTheme.fonts.mono,
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 1,
    color: glassTheme.colors.oledText,
  },
  pressed: {
    opacity: 0.8,
  },
  disabled: {
    opacity: 0.6,
  },
});

import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, Field, Notice, success } from '../components/ui';
import { friendlyError, joinWithCode, useFamily } from '../lib/family';
import { C, R } from '../lib/theme';

/**
 * One place to enter any Healzo code:
 *  - a child's code (from the parent's app → child → "Link their device")
 *  - a family code for a second parent (from More → "Invite another parent")
 * Also opened by links like healzo://join?code=ABC123
 */
export default function Join() {
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ code?: string }>();
  const st = useFamily();
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [needName, setNeedName] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    if (typeof params.code === 'string') setCode(clean(params.code));
  }, [params.code]);

  const linked = st.member;
  const linkedChild = linked?.role === 'child' ? st.children.find(c => c.id === linked.child_id) : null;

  const submit = async () => {
    setErr(null);
    setBusy(true);
    try {
      const role = await joinWithCode(code, needName ? name : undefined);
      if (role === 'need-name') {
        setNeedName(true);
        setErr(null);
        return;
      }
      success();
      router.replace('/');
    } catch (e) {
      setErr(friendlyError(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: C.navy }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={{ flexGrow: 1, padding: 22, paddingTop: insets.top + 14, paddingBottom: insets.bottom + 30 }} keyboardShouldPersistTaps="handled">
        <Pressable onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} style={s.back} hitSlop={10} accessibilityLabel="Back">
          <Ionicons name="arrow-back" size={22} color={C.navy} />
        </Pressable>

        <Text style={s.title}>Enter your code</Text>
        <Text style={s.lead}>Type the 6-letter code from a parent’s Healzo app.</Text>

        <View style={s.card}>
          <TextInput
            value={code}
            onChangeText={t => {
              setCode(clean(t));
              setNeedName(false);
              setErr(null);
            }}
            placeholder="ABC123"
            placeholderTextColor="#B5C3CC"
            autoCapitalize="characters"
            autoCorrect={false}
            autoFocus={!params.code}
            maxLength={6}
            style={s.codeInput}
            accessibilityLabel="Six letter code"
          />

          {needName ? (
            <>
              <Notice tone="mint" icon="people-outline" text="This is a family code for parents. Add your name to join as a parent." />
              <View style={{ height: 12 }} />
              <Field label="Your name" icon="person-outline" value={name} onChangeText={setName} placeholder="e.g. Ravi" maxLength={60} />
            </>
          ) : null}

          {linked ? (
            <Notice
              tone="sun"
              icon="swap-horizontal-outline"
              text={
                linked.role === 'parent'
                  ? `This phone is set up as a parent in “${st.family?.name ?? 'your family'}”. Using a child’s code will switch this phone to that child. Do this on the child’s own phone or tablet.`
                  : `This phone is linked to ${linkedChild?.name ?? 'a child'}. A new code will replace that link.`
              }
            />
          ) : null}

          <Button
            title={needName ? 'Join as parent' : 'Join'}
            variant="leaf"
            icon="arrow-forward"
            loading={busy}
            disabled={code.length !== 6 || (needName && !name.trim())}
            onPress={submit}
            style={{ marginTop: 16 }}
          />
          {err ? <Notice tone="coral" icon="alert-circle-outline" text={err} /> : null}
        </View>

        <View style={s.help}>
          <Text style={s.helpTitle}>Where do I find a code?</Text>
          <Help n="1" text="Children: on the parent’s phone, open Healzo → Family → tap the child → “Link their device”." />
          <Help n="2" text="Second parent: on the first parent’s phone, open Healzo → More → “Invite another parent”." />
          <Help n="3" text="Parents can tap “Share code” to send it on WhatsApp — tapping the link opens Healzo with the code filled in." />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function clean(t: string) {
  return t.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
}

function Help({ n, text }: { n: string; text: string }) {
  return (
    <View style={{ flexDirection: 'row', gap: 10, marginTop: 10 }}>
      <View style={s.num}>
        <Text style={s.numText}>{n}</Text>
      </View>
      <Text style={s.helpText}>{text}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  back: { width: 40, height: 40, borderRadius: 20, backgroundColor: C.mint, alignItems: 'center', justifyContent: 'center' },
  title: { color: C.white, fontSize: 28, fontWeight: '900', marginTop: 22, letterSpacing: -0.6 },
  lead: { color: '#B9D3DC', fontSize: 15, marginTop: 6, lineHeight: 21 },
  card: { backgroundColor: C.white, borderRadius: R.xl, padding: 20, marginTop: 22 },
  codeInput: { fontSize: 34, fontWeight: '900', letterSpacing: 8, textAlign: 'center', color: C.navy, borderWidth: 2, borderColor: C.line, borderRadius: R.lg, paddingVertical: 14, backgroundColor: C.mintSoft },
  help: { backgroundColor: '#ffffff10', borderRadius: R.lg, padding: 16, marginTop: 20 },
  helpTitle: { color: C.white, fontWeight: '800', fontSize: 15 },
  helpText: { flex: 1, color: '#CFE2EA', fontSize: 13.5, lineHeight: 19 },
  num: { width: 22, height: 22, borderRadius: 11, backgroundColor: C.mint, alignItems: 'center', justifyContent: 'center', marginTop: 1 },
  numText: { color: C.navy, fontWeight: '900', fontSize: 12 },
});

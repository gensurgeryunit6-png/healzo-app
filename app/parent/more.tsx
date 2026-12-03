import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import Constants from 'expo-constants';
import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Alert, Linking, Pressable, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, Card, H1, Section, success, tap } from '../../components/ui';
import { deleteFamily, deleteMyAccount, friendlyError, leaveFamily, parentInviteMessage, PRIVACY_URL, spacedCode, useFamily } from '../../lib/family';
import { C, R } from '../../lib/theme';

export default function More() {
  const insets = useSafeAreaInsets();
  const st = useFamily();
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const code = st.family?.parent_code ?? '';
  const familyName = st.family?.name ?? 'your family';

  const Item = ({ icon, label, sub, onPress, danger }: { icon: any; label: string; sub?: string; onPress: () => void; danger?: boolean }) => (
    <Pressable
      onPress={() => { tap(); onPress(); }}
      disabled={!!busy}
      style={({ pressed }) => [s.item, pressed && { backgroundColor: C.paper }]}
      accessibilityRole="button"
    >
      <Ionicons name={icon} size={20} color={danger ? C.danger : C.teal} />
      <View style={{ flex: 1 }}>
        <Text style={[s.itemText, danger && { color: C.danger }]}>{label}</Text>
        {sub ? <Text style={s.itemSub}>{sub}</Text> : null}
      </View>
      {busy === label ? <ActivityIndicator color={C.muted} /> : <Ionicons name="chevron-forward" size={18} color={C.muted} />}
    </Pressable>
  );

  const run = async (label: string, fn: () => Promise<void>) => {
    setBusy(label);
    try {
      await fn();
      success();
      router.replace('/');
    } catch (e) {
      Alert.alert('Sorry', friendlyError(e));
    } finally {
      setBusy(null);
    }
  };

  const share = () => Share.share({ message: parentInviteMessage(code, st.family?.name) }).catch(() => {});
  const copy = async () => {
    await Clipboard.setStringAsync(code);
    tap();
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const confirmDeleteFamily = () =>
    Alert.alert(
      `Delete the ${familyName} family?`,
      'This permanently deletes every child, all screen time, activities, points, rewards and kit orders, and signs out every phone in the family.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Continue',
          style: 'destructive',
          onPress: () =>
            Alert.alert('Are you sure?', 'This can’t be undone.', [
              { text: 'Keep my family', style: 'cancel' },
              { text: 'Delete everything', style: 'destructive', onPress: () => run('Delete family and all data', deleteFamily) },
            ]),
        },
      ],
    );

  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.paper }} contentContainerStyle={{ padding: 20, paddingTop: insets.top + 16, paddingBottom: 30 }}>
      <H1 eyebrow="SETTINGS" title="More" />

      <Section title="Invite another parent" />
      <Card>
        <Text style={s.text}>Your partner or a grandparent can join {familyName} on their own phone. Send them the invite, or let them type the code.</Text>
        <Pressable onPress={copy} style={s.codeBox} accessibilityLabel={`Family code ${code}. Tap to copy.`}>
          <Text style={s.code}>{spacedCode(code)}</Text>
          <Text style={s.copy}>{copied ? 'Copied ✓' : 'Tap to copy'}</Text>
        </Pressable>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Button title="Send invite" icon="share-social-outline" onPress={share} style={{ flex: 1 }} small />
          <Button title={copied ? 'Copied' : 'Copy code'} variant="secondary" icon="copy-outline" onPress={copy} small />
        </View>
        <Text style={s.small}>The invite has the install link and a tap-to-join link. Keep the code private: anyone with it can manage your family.</Text>
      </Card>

      <Section title="Learn" />
      <View style={s.list}>
        <Item icon="bulb-outline" label="Expert tips & screen-time guidelines" onPress={() => router.push('/tips')} />
        <Item icon="leaf-outline" label="Gardening guides" onPress={() => router.push('/guides')} />
      </View>

      <Section title="Account" />
      <View style={s.list}>
        <Item icon="key-outline" label="Enter a join code" sub="Join another family or link this phone to a child" onPress={() => router.push('/join')} />
        <Item icon="shield-checkmark-outline" label="Privacy" onPress={() => router.push('/privacy')} />
        <Item icon="document-text-outline" label="Full privacy policy" onPress={() => Linking.openURL(PRIVACY_URL).catch(() => {})} />
      </View>

      <Section title="Your data" />
      <View style={s.list}>
        <Item
          icon="log-out-outline"
          label="Leave family on this phone"
          sub="Unlinks this phone. The family’s data stays."
          onPress={() =>
            Alert.alert('Leave this family?', 'This phone will be unlinked. Your family’s data stays for the other members, and you can come back with the family code.', [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Leave', style: 'destructive', onPress: () => run('Leave family on this phone', leaveFamily) },
            ])
          }
        />
        <Item
          icon="person-remove-outline"
          label="Delete my account"
          sub="Deletes this phone’s account and its kit orders."
          danger
          onPress={() =>
            Alert.alert('Delete your account on this phone?', 'This phone is removed from the family and its account and kit orders are deleted. The rest of the family keeps their data. If you are the only parent, use “Delete family and all data” instead.', [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Delete my account', style: 'destructive', onPress: () => run('Delete my account', deleteMyAccount) },
            ])
          }
        />
        <Item
          icon="trash-outline"
          label="Delete family and all data"
          sub="Deletes every child, log, reward and order for good."
          danger
          onPress={confirmDeleteFamily}
        />
      </View>
      <Text style={s.small2}>To remove just one child, open their profile and tap Remove.</Text>
      <Text style={s.version}>Healzo v{Constants.expoConfig?.version ?? '1.0.0'} · Less screen. More life.</Text>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  text: { color: C.muted, fontSize: 13.5, lineHeight: 20 },
  codeBox: { alignItems: 'center', paddingVertical: 14, marginVertical: 14, borderRadius: R.lg, borderWidth: 2, borderStyle: 'dashed', borderColor: '#9ED8CF', backgroundColor: C.mintSoft },
  code: { fontSize: 32, fontWeight: '900', letterSpacing: 5, color: C.navy },
  copy: { color: C.teal, fontWeight: '700', fontSize: 12, marginTop: 4 },
  small: { color: C.muted, fontSize: 11.5, marginTop: 12, lineHeight: 16 },
  small2: { color: C.muted, fontSize: 12, marginTop: 10, textAlign: 'center' },
  list: { backgroundColor: C.white, borderRadius: R.lg, borderWidth: 1, borderColor: C.line, overflow: 'hidden' },
  item: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16, borderBottomWidth: 1, borderBottomColor: C.line },
  itemText: { fontSize: 15, color: C.ink, fontWeight: '600' },
  itemSub: { fontSize: 12, color: C.muted, marginTop: 2 },
  version: { textAlign: 'center', color: C.muted, fontSize: 12, marginTop: 22 },
});

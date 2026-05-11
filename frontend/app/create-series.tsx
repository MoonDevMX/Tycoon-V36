import { View, Text, ScrollView, TouchableOpacity, StyleSheet, TextInput, SafeAreaView } from 'react-native';
import { router } from 'expo-router';
import { useState } from 'react';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useGame } from '../src/game/state';
import { TV_NETWORKS_SEED } from '../src/game/data';
import { T } from '../src/ui/theme';
import { TopBar } from '../src/ui/components';
import { uiAlert } from '../src/ui/ui-alert';
import type { TVChannelKind, TVReleaseStrategy } from '../src/game/types';

const BRAND_OPTIONS: { k: 'original' | 'sequel' | 'prequel' | 'spinoff'; label: string; icon: string }[] = [
  { k: 'original', label: 'Original', icon: 'star-shooting' },
  { k: 'sequel', label: 'Sequel', icon: 'arrow-right-bold' },
  { k: 'prequel', label: 'Prequel', icon: 'arrow-left-bold' },
  { k: 'spinoff', label: 'Spinoff', icon: 'source-branch' },
];

const STRAT: { k: TVReleaseStrategy; label: string; icon: string; desc: string }[] = [
  { k: 'tv', label: 'Direct to TV', icon: 'television-classic', desc: 'Air on a TV network. Network pays you a license fee per season.' },
  { k: 'streaming', label: 'Direct to Streaming', icon: 'play-circle', desc: 'Premiere on your streaming service. Boosts subscribers & popularity.' },
  { k: 'hybrid', label: 'Hybrid', icon: 'compare-horizontal', desc: 'TV first then streaming (or vice versa) with a release window.' },
];

export default function CreateSeriesScreen() {
  const { state, createTVSeries } = useGame();
  const [title, setTitle] = useState('');
  const [brand, setBrand] = useState<'original' | 'sequel' | 'prequel' | 'spinoff'>('original');
  const [franchiseId, setFranchiseId] = useState<string | null>(null);
  const [seasons, setSeasons] = useState('1');
  const [episodes, setEpisodes] = useState('10');
  const [budgetM, setBudgetM] = useState('50');
  const [strategy, setStrategy] = useState<TVReleaseStrategy>('streaming');
  const [streamSvcId, setStreamSvcId] = useState<string | null>(null);
  const [streamTiers, setStreamTiers] = useState<string[]>([]);
  const [hybridWindow, setHybridWindow] = useState(4);
  const [networkId, setNetworkId] = useState<string | null>(null);

  if (!state) return null;
  const playerFranchises = state.franchises.filter(f => f.studioId === state.player.id);
  const playerSvcs = (state.streamingServices || []).filter(sv => sv.studioId === state.player.id);
  const allNetworks = state.tvNetworks && state.tvNetworks.length > 0 ? state.tvNetworks : TV_NETWORKS_SEED;
  const targetSvc = playerSvcs.find(sv => sv.id === streamSvcId);

  const seasonsNum = parseInt(seasons, 10) || 0;
  const episodesNum = parseInt(episodes, 10) || 0;
  const budgetNum = parseFloat(budgetM) || 0;
  const totalCostB = (budgetNum * seasonsNum) / 1000;

  const submit = () => {
    if (!title.trim()) { uiAlert('Title required', 'Pick a title for your series.'); return; }
    if ((brand === 'sequel' || brand === 'prequel' || brand === 'spinoff') && !franchiseId) { uiAlert('Franchise required', 'Pick the parent franchise for this sequel/prequel/spinoff.'); return; }
    if (strategy === 'streaming' || strategy === 'hybrid') {
      if (!streamSvcId) { uiAlert('Streaming target required', 'Pick a streaming service.'); return; }
    }
    if (strategy === 'tv' || strategy === 'hybrid') {
      if (!networkId) { uiAlert('TV network required', 'Pick a TV network to air this series.'); return; }
    }
    const r = createTVSeries({
      title: title.trim(),
      brand,
      franchiseId: franchiseId || undefined,
      seasons: seasonsNum,
      episodesPerSeason: episodesNum,
      budgetMPerSeason: budgetNum,
      releaseStrategy: strategy,
      streamingTargetServiceId: (strategy === 'streaming' || strategy === 'hybrid') ? streamSvcId || undefined : undefined,
      streamingTargetTierIds: (strategy === 'streaming' || strategy === 'hybrid') ? streamTiers : undefined,
      streamingWindowWeeks: strategy === 'hybrid' ? hybridWindow : undefined,
      tvNetworkId: (strategy === 'tv' || strategy === 'hybrid') ? networkId || undefined : undefined,
    });
    if (r.error) { uiAlert('Cannot greenlight', r.error); return; }
    uiAlert('Series greenlit ✓', `${title} is now in production. ${seasonsNum} season${seasonsNum !== 1 ? 's' : ''} committed.`);
    router.replace('/series');
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: T.panel }} edges={['top', 'bottom']}>
      <TopBar title="Create TV Series" onBack={() => router.back()} onHome={() => router.replace('/dashboard')} />
      <ScrollView style={{ flex: 1, backgroundColor: T.panel }} contentContainerStyle={{ padding: 16, paddingBottom: 80 }} keyboardShouldPersistTaps="handled">
        <Text style={s.lbl}>TITLE</Text>
        <TextInput value={title} onChangeText={setTitle} placeholder="e.g. The Apex Files" placeholderTextColor={T.textMute} maxLength={42} style={s.inp} testID="series-title" />

        <Text style={s.lbl}>BRAND</Text>
        <View style={s.rowWrap}>
          {BRAND_OPTIONS.map(b => (
            <TouchableOpacity key={b.k} style={[s.chip, brand === b.k && { backgroundColor: T.magenta, borderColor: T.magenta }]} onPress={() => setBrand(b.k)} testID={`series-brand-${b.k}`}>
              <MaterialCommunityIcons name={b.icon as any} size={12} color={brand === b.k ? T.cardDark : T.text} />
              <Text style={[s.chipTxt, brand === b.k && { color: T.cardDark }, { marginLeft: 4 }]}>{b.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {(brand === 'sequel' || brand === 'prequel' || brand === 'spinoff') ? (
          <>
            <Text style={s.lbl}>PARENT FRANCHISE</Text>
            {playerFranchises.length === 0 ? (
              <Text style={s.hint}>You don't own any franchises yet. Pick "Original" instead.</Text>
            ) : (
              <View style={s.rowWrap}>
                {playerFranchises.map(f => (
                  <TouchableOpacity key={f.id} style={[s.chip, franchiseId === f.id && { backgroundColor: T.cyan, borderColor: T.cyan }]} onPress={() => setFranchiseId(f.id)} testID={`series-fr-${f.id}`}>
                    <Text style={[s.chipTxt, franchiseId === f.id && { color: T.cardDark }]}>{f.name}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </>
        ) : null}

        <Text style={s.lbl}>SEASONS GREENLIT (1–5)</Text>
        <View style={s.rowWrap}>
          {[1, 2, 3, 4, 5].map(n => (
            <TouchableOpacity key={n} style={[s.chip, seasonsNum === n && { backgroundColor: T.yellow, borderColor: T.yellow }]} onPress={() => setSeasons(String(n))} testID={`series-seasons-${n}`}>
              <Text style={[s.chipTxt, seasonsNum === n && { color: T.cardDark }]}>{n} season{n !== 1 ? 's' : ''}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={s.lbl}>EPISODES PER SEASON (6–22)</Text>
        <View style={s.rowWrap}>
          {[6, 8, 10, 13, 16, 22].map(n => (
            <TouchableOpacity key={n} style={[s.chip, episodesNum === n && { backgroundColor: T.cyan, borderColor: T.cyan }]} onPress={() => setEpisodes(String(n))} testID={`series-eps-${n}`}>
              <Text style={[s.chipTxt, episodesNum === n && { color: T.cardDark }]}>{n} eps</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={s.lbl}>BUDGET PER SEASON ($M)</Text>
        <TextInput value={budgetM} onChangeText={(v) => setBudgetM(v.replace(/[^0-9.]/g, ''))} keyboardType="decimal-pad" maxLength={5} style={s.inp} testID="series-budget" />
        <View style={s.rowWrap}>
          {[30, 50, 80, 120, 200].map(n => (
            <TouchableOpacity key={n} style={[s.chip]} onPress={() => setBudgetM(String(n))}>
              <Text style={s.chipTxt}>${n}M</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={s.lbl}>RELEASE STRATEGY</Text>
        <View style={s.rowWrap}>
          {STRAT.map(st => (
            <TouchableOpacity key={st.k} style={[s.stratCard, strategy === st.k && { backgroundColor: T.cyan, borderColor: T.cyan }]} onPress={() => setStrategy(st.k)} testID={`series-strat-${st.k}`}>
              <MaterialCommunityIcons name={st.icon as any} size={18} color={strategy === st.k ? T.cardDark : T.text} />
              <Text style={[s.stratLabel, strategy === st.k && { color: T.cardDark }]}>{st.label}</Text>
              <Text style={[s.stratDesc, strategy === st.k && { color: T.cardDark }]}>{st.desc}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {(strategy === 'streaming' || strategy === 'hybrid') && (
          <View style={s.subPanel}>
            <Text style={s.subLbl}>STREAMING SERVICE</Text>
            {playerSvcs.length === 0 ? (
              <Text style={s.hint}>Launch a streaming service first.</Text>
            ) : (
              <View style={s.rowWrap}>
                {playerSvcs.map(sv => (
                  <TouchableOpacity key={sv.id} style={[s.chip, streamSvcId === sv.id && { backgroundColor: T.cyan, borderColor: T.cyan }]} onPress={() => { setStreamSvcId(sv.id); setStreamTiers(sv.tiers.map(t => t.id)); }} testID={`series-svc-${sv.id}`}>
                    <Text style={[s.chipTxt, streamSvcId === sv.id && { color: T.cardDark }]}>{sv.name}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
            {targetSvc ? (
              <>
                <Text style={s.subLbl}>TIERS CARRYING THE SERIES</Text>
                <View style={s.rowWrap}>
                  {targetSvc.tiers.map(t => {
                    const active = streamTiers.includes(t.id);
                    return (
                      <TouchableOpacity key={t.id} style={[s.chip, active && { backgroundColor: T.yellow, borderColor: T.yellow }]} onPress={() => setStreamTiers(prev => prev.includes(t.id) ? prev.filter(x => x !== t.id) : [...prev, t.id])} testID={`series-tier-${t.id}`}>
                        <Text style={[s.chipTxt, active && { color: T.cardDark }]}>{t.name}</Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </>
            ) : null}
          </View>
        )}

        {(strategy === 'tv' || strategy === 'hybrid') && (
          <View style={s.subPanel}>
            <Text style={s.subLbl}>TV NETWORK</Text>
            <View style={s.rowWrap}>
              {allNetworks.map(n => (
                <TouchableOpacity key={n.id} style={[s.chip, networkId === n.id && { backgroundColor: T.magenta, borderColor: T.magenta }]} onPress={() => setNetworkId(n.id)} testID={`series-net-${n.id}`}>
                  <Text style={[s.chipTxt, networkId === n.id && { color: T.cardDark }]}>{n.name} · {n.kind === 'premium' ? 'Premium' : n.kind === 'cable' ? 'Cable' : 'Public'}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        {strategy === 'hybrid' && (
          <View style={s.subPanel}>
            <Text style={s.subLbl}>HYBRID RELEASE WINDOW (weeks)</Text>
            <View style={s.rowWrap}>
              {[0, 4, 8, 12].map(w => (
                <TouchableOpacity key={w} style={[s.chip, hybridWindow === w && { backgroundColor: T.magenta, borderColor: T.magenta }]} onPress={() => setHybridWindow(w)} testID={`series-win-${w}`}>
                  <Text style={[s.chipTxt, hybridWindow === w && { color: T.cardDark }]}>{w === 0 ? 'Day & Date' : `${w}w`}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        <View style={s.quoteBox}>
          <Text style={s.quoteLbl}>TOTAL BUDGET COMMITMENT</Text>
          <Text style={s.quoteVal}>${totalCostB.toFixed(2)}B</Text>
          <Text style={s.quoteSub}>{seasonsNum} × ${budgetNum.toFixed(0)}M · You have ${state.player.cash.toFixed(2)}B cash · {episodesNum} episodes/season</Text>
        </View>

        <TouchableOpacity style={[s.submit, totalCostB > state.player.cash && { opacity: 0.5 }]} onPress={submit} disabled={totalCostB > state.player.cash} testID="series-submit">
          <MaterialCommunityIcons name="movie-roll" size={20} color={T.cardDark} />
          <Text style={s.submitTxt}>GREENLIGHT SERIES</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  lbl: { color: T.text, fontWeight: '900', fontSize: 12, marginTop: 16 },
  subLbl: { color: T.text, fontWeight: '900', fontSize: 11, marginTop: 8, marginBottom: 4 },
  hint: { color: T.textDim, fontSize: 11, marginTop: 6, fontStyle: 'italic' },
  inp: { backgroundColor: T.cardDark, color: T.text, padding: 10, borderRadius: 8, marginTop: 6, fontSize: 14, fontWeight: '700', borderWidth: 1, borderColor: T.border },
  rowWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 6 },
  chip: { flexDirection: 'row', alignItems: 'center', backgroundColor: T.cardDark, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 14, borderWidth: 1.5, borderColor: T.border },
  chipTxt: { color: T.text, fontWeight: '800', fontSize: 11 },
  stratCard: { width: '100%', backgroundColor: T.cardDark, padding: 12, borderRadius: 10, borderWidth: 1.5, borderColor: T.border, marginTop: 4 },
  stratLabel: { color: T.text, fontWeight: '900', fontSize: 13, marginTop: 4 },
  stratDesc: { color: T.textDim, fontSize: 11, marginTop: 2 },
  subPanel: { backgroundColor: T.card, padding: 10, borderRadius: 8, marginTop: 8, borderWidth: 1, borderColor: T.border },
  quoteBox: { backgroundColor: T.cardDark, padding: 14, borderRadius: 10, marginTop: 18, borderWidth: 1, borderColor: T.border },
  quoteLbl: { color: T.textDim, fontSize: 10, fontWeight: '900' },
  quoteVal: { color: T.green, fontSize: 24, fontWeight: '900', marginTop: 2 },
  quoteSub: { color: T.textDim, fontSize: 11, marginTop: 4 },
  submit: { marginTop: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: T.yellow, paddingVertical: 14, borderRadius: 10 },
  submitTxt: { color: T.cardDark, fontWeight: '900', fontSize: 14 },
});
